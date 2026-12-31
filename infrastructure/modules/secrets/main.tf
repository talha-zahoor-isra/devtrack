resource "aws_secretsmanager_secret" "app" {
  name                    = "${var.project_name}/application"
  description             = "DevTrack runtime secrets. Add JSON keys MONGODB_URI and JWT_SECRET after creation."
  recovery_window_in_days = 7
}
