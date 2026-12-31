variable "project_name" { type = string }
variable "environment" { type = string }
variable "ecs_cluster_name" { type = string }
variable "ecs_service_name" { type = string }
variable "log_retention_days" {
  type    = number
  default = 7
}
variable "alarm_email" {
  type    = string
  default = ""
}


