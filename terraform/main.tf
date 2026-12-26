# Default VPC
data "aws_vpc" "default" {
  default = true
}

data "aws_ssm_parameter" "amazon_linux_ami" {
  name = "/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64"
}

# Default subnet
data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
}

# Security group
resource "aws_security_group" "paceledger" {
  name        = "${var.project_name}-${var.environment}-sg"
  description = "Security group for PaceLedger EC2"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "SSH restricted to allowed IP"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.ssh_allowed_cidr]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.project_name}-${var.environment}-sg"
    Environment = var.environment
  }
}

# IAM role for EC2
resource "aws_iam_role" "paceledger_ec2" {
  name = "${var.project_name}-${var.environment}-ec2-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Service = "ec2.amazonaws.com"
      }
      Action = "sts:AssumeRole"
    }]
  })

  tags = {
    Name        = "${var.project_name}-${var.environment}-ec2-role"
    Environment = var.environment
  }
}

# Instance profile
resource "aws_iam_instance_profile" "paceledger" {
  name = "${var.project_name}-${var.environment}-instance-profile"
  role = aws_iam_role.paceledger_ec2.name
}

resource "aws_iam_role_policy" "paceledger_ssm_read" {
  name = "${var.project_name}-${var.environment}-ssm-read"
  role = aws_iam_role.paceledger_ec2.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "ssm:GetParameter"
      ]
      Resource = "arn:aws:ssm:${var.aws_region}:*:parameter${var.mongodb_parameter_name}"
    }]
  })
}

resource "aws_instance" "paceledger" {
  ami                         = data.aws_ssm_parameter.amazon_linux_ami.value
  instance_type               = var.ec2_instance_type
  subnet_id                   = data.aws_subnets.default.ids[0]
  associate_public_ip_address = true
  iam_instance_profile        = aws_iam_instance_profile.paceledger.name
  vpc_security_group_ids      = [aws_security_group.paceledger.id]

  depends_on = [
    aws_iam_role_policy.paceledger_ssm_read
  ]

  user_data = <<-EOF
    #!/bin/bash
    set -eu
    umask 077

    dnf update -y
    dnf install -y docker awscli curl
    systemctl enable --now docker

    mkdir -p /opt/paceledger
    chmod 700 /opt/paceledger

    aws ssm get-parameter \
      --name "${var.mongodb_parameter_name}" \
      --with-decryption \
      --query "Parameter.Value" \
      --output text \
      --region "${var.aws_region}" \
      > /opt/paceledger/mongodb_uri
    chmod 600 /opt/paceledger/mongodb_uri
    {
      printf 'MONGODB_URI=%s\n' "$(cat /opt/paceledger/mongodb_uri)"
      printf 'CLIENT_URL=%s\n' "${var.client_url}"
    } > /opt/paceledger/runtime.env

    chmod 600 /opt/paceledger/runtime.env
    rm -f /opt/paceledger/mongodb_uri

    mkdir -p /usr/local/lib/docker/cli-plugins
    curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 \
      -o /usr/local/lib/docker/cli-plugins/docker-compose

    chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

    docker compose version

    cat > /opt/paceledger/compose.env <<'ENVEOF'
BACKEND_IMAGE=${var.backend_image}
FRONTEND_IMAGE=${var.frontend_image}
ENVEOF

    chmod 600 /opt/paceledger/compose.env

    cat > /opt/paceledger/docker-compose.yml <<'COMPOSEEOF'
services:
  backend:
    image: $${BACKEND_IMAGE}
    container_name: paceledger-backend
    restart: unless-stopped
    env_file:
      - /opt/paceledger/runtime.env
    environment:
      NODE_ENV: production
      PORT: 5001
    healthcheck:
      test:
        - CMD
        - node
        - -e
        - "fetch('http://127.0.0.1:5001/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
      interval: 30s
      timeout: 5s
      retries: 5
      start_period: 60s
  frontend:
    image: $${FRONTEND_IMAGE}
    container_name: paceledger-frontend
    restart: unless-stopped
    ports:
      - "80:80"
    depends_on:
      backend:
        condition: service_healthy
COMPOSEEOF

    chmod 600 /opt/paceledger/docker-compose.yml

    cd /opt/paceledger

    docker compose \
      --env-file /opt/paceledger/compose.env \
      -f /opt/paceledger/docker-compose.yml \
      pull

    docker compose \
      --env-file /opt/paceledger/compose.env \
      -f /opt/paceledger/docker-compose.yml \
      up -d
  EOF

  tags = {
    Name        = "${var.project_name}-${var.environment}"
    Environment = var.environment
  }
}
