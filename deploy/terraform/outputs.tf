output "public_ip" {
  description = "Elastic IP of the CineVault server."
  value       = aws_eip.app.public_ip
}

output "public_dns" {
  description = "Public DNS name of the CineVault server."
  value       = aws_eip.app.public_dns
}

output "app_url" {
  description = "Public URL of the application."
  value       = var.app_port == 80 ? "http://${aws_eip.app.public_ip}" : "http://${aws_eip.app.public_ip}:${var.app_port}"
}

output "instance_id" {
  value = aws_instance.app.id
}

output "ssh_user" {
  value = "ubuntu"
}
