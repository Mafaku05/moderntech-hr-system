<template>
  <div class="container py-3">
    <h2>Payroll</h2>
    <div class="mb-3">
      <label class="form-label">Select employee</label>
      <select v-model="selectedId" class="form-select">
        <option value="">-- Choose --</option>
        <option v-for="e in employees" :key="e.id" :value="e.id">
          {{ e.firstName }} {{ e.lastName }} — R {{ e.salary.toLocaleString() }}
        </option>
      </select>
    </div>

    <div v-if="selectedEmployee" class="card p-3 mb-3">
      <h4>Payslip — {{ selectedEmployee.firstName }} {{ selectedEmployee.lastName }}</h4>
      <p><strong>Gross salary:</strong> R {{ selectedEmployee.salary.toLocaleString() }}</p>
      <p><strong>Tax (10%):</strong> R {{ tax.toLocaleString() }}</p>
      <p><strong>Other deductions (2%):</strong> R {{ other.toLocaleString() }}</p>
      <p><strong>Net pay:</strong> R {{ net.toLocaleString() }}</p>

      <div class="mt-3">
        <button class="btn btn-outline-secondary me-2" @click="printPayslip">
          Print / Save PDF
        </button>
        <button class="btn btn-primary" @click="downloadJSON">Download JSON</button>
      </div>
    </div>

    <div v-if="!selectedEmployee" class="alert alert-info">
      Select an employee to generate a payslip.
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      employees: [],
      selectedId: '',
    }
  },
  computed: {
    selectedEmployee() {
      if (!this.selectedId) return null
      return this.employees.find((e) => e.id == this.selectedId)
    },
    tax() {
      return this.selectedEmployee ? Math.round(this.selectedEmployee.salary * 0.1) : 0
    },
    other() {
      return this.selectedEmployee ? Math.round(this.selectedEmployee.salary * 0.02) : 0
    },
    net() {
      return this.selectedEmployee
        ? Math.round(this.selectedEmployee.salary - this.tax - this.other)
        : 0
    },
  },
  methods: {
    load() {
      const raw = localStorage.getItem('employees') || '[]'
      this.employees = JSON.parse(raw)
    },
    printPayslip() {
      // open a new window with formatted payslip then call print
      const e = this.selectedEmployee
      const html = `
        <html><head><title>Payslip</title>
        <style>body{font-family: Arial; padding:20px} .box{border:1px solid #ccc;padding:15px}</style>
        </head><body>
        <div class="box">
          <h2>Payslip — ${e.firstName} ${e.lastName}</h2>
          <p>Gross salary: R ${e.salary.toLocaleString()}</p>
          <p>Tax (10%): R ${this.tax.toLocaleString()}</p>
          <p>Other (2%): R ${this.other.toLocaleString()}</p>
          <p><strong>Net pay: R ${this.net.toLocaleString()}</strong></p>
        </div>
        </body></html>
      `
      const w = window.open('', '_blank')
      w.document.write(html)
      w.document.close()
      w.focus()
      w.print()
    },
    downloadJSON() {
      const data = JSON.stringify(this.selectedEmployee, null, 2)
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `payslip-${this.selectedEmployee.id}.json`
      a.click()
      URL.revokeObjectURL(url)
    },
  },
  mounted() {
    this.load()
    // allow ?employee= query param to preselect
    const p = new URLSearchParams(window.location.search)
    if (p.get('employee')) this.selectedId = p.get('employee')
  },
}
</script>

<style scoped>
.container {
  max-width: 900px;
}
.card {
  border: 1px solid #ddd;
  border-radius: 5px;
}
.card h4 {
  margin-bottom: 15px;
}
.btn {
  min-width: 150px;
}
</style>
