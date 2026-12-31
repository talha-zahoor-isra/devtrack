variable "project_name" { type = string }
variable "vpc_id" { type = string }
variable "alb_security_group" { type = string }
variable "ecs_security_group" { type = string }
variable "public_subnet_ids" { type = list(string) }
variable "container_port" {
  type    = number
  default = 5000
}
variable "health_check_path" {
  type    = string
  default = "/health"
}
