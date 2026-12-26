
variable "aws_region" {
  description = "AWS region for PaceLedger infrastructure"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "paceledger"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "staging"
}

variable "ec2_instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "ssh_allowed_cidr" {
  description = "IP address allowed to access SSH"
  type        = string

  validation {
    condition     = can(cidrhost(var.ssh_allowed_cidr, 0))
    error_message = "Provide a valid CIDR block."
  }
}

variable "backend_image" {
  description = "PaceLedger backend Docker image in GHCR"
  type        = string
  default     = "ghcr.io/gowtham0301/paceledger-backend:latest"
}

variable "frontend_image" {
  description = "PaceLedger frontend Docker image in GHCR"
  type        = string
  default     = "ghcr.io/gowtham0301/paceledger-frontend:latest"
}

variable "client_url" {
  description = "Public frontend URL allowed by backend CORS"
  type        = string
}

variable "mongodb_parameter_name" {
  description = "SSM parameter name for the staging MongoDB URI"
  type        = string
  default     = "/paceledger/staging/MONGODB_URI"
}
