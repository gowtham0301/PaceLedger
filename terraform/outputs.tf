output "ec2_instance_id" {
  description = "PaceLedger EC2 instance ID"
  value       = aws_instance.paceledger.id
}

output "ec2_public_ip" {
  description = "PaceLedger EC2 public IP"
  value       = aws_instance.paceledger.public_ip
}

output "ec2_public_dns" {
  description = "PaceLedger EC2 public DNS"
  value       = aws_instance.paceledger.public_dns
}

output "security_group_id" {
  description = "PaceLedger security group ID"
  value       = aws_security_group.paceledger.id
}
