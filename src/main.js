import 'bootstrap/dist/css/bootstrap.min.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

// bootstrap import (if present)
// import 'bootstrap/dist/css/bootstrap.min.css';

// Seed localStorage from /src/data/employees.js if not present
import defaultEmployees from './data/employees.js'

import './assets/main.css'

function seedEmployees() {
  try {
    const existing = localStorage.getItem('employees')
    if (!existing) {
      localStorage.setItem('employees', JSON.stringify(defaultEmployees))
    }
  } catch (e) {
    console.error('Could not seed localStorage', e)
  }
}
seedEmployees()

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
