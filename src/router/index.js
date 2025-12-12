import { createRouter, createWebHistory } from 'vue-router'
import EmployeesView from '../views/EmployeesView.vue'
import EmployeeProfileView from '../views/EmployeeProfileView.vue'
import PayrollView from '../views/PayrollView.vue'
import DashboardView from '../views/DashboardView.vue'

const routes = [
  { path: '/', name: 'employees', component: EmployeesView },
  { path: '/dashboard', name: 'dashboard', component: DashboardView },
  { path: '/payroll', name: 'payroll', component: PayrollView },
  { path: '/employee/:id', name: 'employee-profile', component: EmployeeProfileView, props: true },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
