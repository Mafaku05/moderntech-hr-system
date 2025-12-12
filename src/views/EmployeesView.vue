<template>
  <main class="page">
    <h1>Employees</h1>

    <div class="mb-3 d-flex gap-2">
      <router-link class="btn btn-outline-secondary btn-sm" to="/dashboard">Dashboard</router-link>
      <router-link class="btn btn-outline-primary btn-sm" to="/payroll">Payroll</router-link>
    </div>

    <!-- Search -->
    <input
      v-model="search"
      class="form-control mb-4"
      type="text"
      placeholder="Search by name, department, or role..."
    />

    <!-- Department Filter -->
    <select v-model="departmentFilter" class="form-select mb-4">
      <option value="">All Departments</option>
      <option v-for="d in departments" :key="d" :value="d">
        {{ d }}
      </option>
    </select>

    <!-- Sorting -->
    <select v-model="sortOrder" class="form-select mb-4">
      <option value="az">Sort A → Z</option>
      <option value="za">Sort Z → A</option>
    </select>

    <!-- EMPLOYEE CARDS GRID -->
    <section class="cards">
      <div v-for="emp in filteredEmployees" :key="emp.id" class="card shadow-sm p-3">
        <h4>{{ emp.firstName }} {{ emp.lastName }}</h4>
        <p><strong>Role:</strong> {{ emp.position }}</p>
        <p><strong>Department:</strong> {{ emp.department }}</p>

        <router-link class="btn btn-primary btn-sm mt-2" :to="`/employee/${emp.id}`">
          View Profile
        </router-link>
      </div>
    </section>
  </main>
</template>

<script>
import employees from '../data/employees.js'

export default {
  name: 'EmployeesView',
  data() {
    return {
      employees,
      search: '',
      departmentFilter: '',
      sortOrder: 'az',
    }
  },

  computed: {
    departments() {
      return [...new Set(this.employees.map((emp) => emp.department))]
    },

    filteredEmployees() {
      let list = this.employees

      // Search
      const t = this.search.toLowerCase()
      list = list.filter(
        (emp) =>
          emp.firstName.toLowerCase().includes(t) ||
          emp.lastName.toLowerCase().includes(t) ||
          emp.position.toLowerCase().includes(t) ||
          emp.department.toLowerCase().includes(t),
      )

      // Department Filter
      if (this.departmentFilter !== '') {
        list = list.filter((emp) => emp.department === this.departmentFilter)
      }

      // Sorting
      list = [...list].sort((a, b) => {
        const nameA = (a.firstName + ' ' + a.lastName).toLowerCase()
        const nameB = (b.firstName + ' ' + b.lastName).toLowerCase()
        return this.sortOrder === 'az' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA)
      })

      return list
    },
  },
}
</script>

<style scoped>
.page {
  padding: 20px;
}

/* GRID FIX */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}

.card {
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
}
</style>
