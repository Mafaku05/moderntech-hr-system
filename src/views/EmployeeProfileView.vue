<template>
  <div class="container py-3">
    <div v-if="employee" class="row">
      <div class="col-md-8">
        <div class="card p-3 mb-3">
          <h3>{{ employee.firstName }} {{ employee.lastName }}</h3>
          <p><strong>Position:</strong> {{ employee.position }}</p>
          <p><strong>Department:</strong> {{ employee.department }}</p>
          <p><strong>Email:</strong> {{ employee.email }}</p>
          <p><strong>Phone:</strong> {{ employee.phone }}</p>
          <p><strong>Address:</strong> {{ employee.address }}</p>
          <p><strong>Date Hired:</strong> {{ employee.dateHired }}</p>
          <p><strong>Employment Type:</strong> {{ employee.employmentType }}</p>

          <hr />
          <h5>Emergency Contact</h5>
          <p><strong>Name:</strong> {{ employee.emergencyContact.name }}</p>
          <p><strong>Phone:</strong> {{ employee.emergencyContact.phone }}</p>

          <hr />
          <h5>Performance Reviews</h5>
          <ul>
            <li v-for="(r, idx) in employee.performanceReviews" :key="idx">
              {{ r.date }} — {{ r.reviewer }}: {{ r.summary }} (Score: {{ r.score }})
            </li>
          </ul>
        </div>

        <!-- Time off request -->
        <div class="card p-3 mb-3">
          <h5>Submit Time-Off Request</h5>
          <form @submit.prevent="submitLeave">
            <div class="mb-2">
              <label class="form-label">Date</label>
              <input v-model="leave.date" type="date" class="form-control" required />
            </div>
            <div class="mb-2">
              <label class="form-label">Type</label>
              <select v-model="leave.type" class="form-select" required>
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Family Responsibility">Family Responsibility</option>
              </select>
            </div>
            <div class="mb-2">
              <label class="form-label">Notes (optional)</label>
              <textarea v-model="leave.notes" class="form-control" rows="2"></textarea>
            </div>
            <button class="btn btn-primary" type="submit">Submit Request</button>
            <span v-if="message" class="ms-3 text-success">{{ message }}</span>
          </form>
        </div>

        <!-- Attendance -->
        <div class="card p-3 mb-3">
          <h5>Attendance</h5>
          <p>
            Today: <strong>{{ todaysAttendanceStatus }}</strong>
          </p>
          <div class="d-flex gap-2">
            <button class="btn btn-success" @click="checkIn">Check In</button>
            <button class="btn btn-warning" @click="checkOut">Check Out</button>
          </div>

          <hr />
          <h6>Attendance Log (recent)</h6>
          <ul>
            <li v-for="(a, i) in recentAttendance" :key="i">
              {{ a.date }} — In: {{ a.checkIn || '-' }} Out: {{ a.checkOut || '-' }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Right column: quick actions -->
      <div class="col-md-4">
        <div class="card p-3 mb-3">
          <h5>Payroll</h5>
          <p><strong>Salary:</strong> R {{ employee.salary.toLocaleString() }}</p>
          <p><strong>Monthly Net (example):</strong> R {{ netSalary }}</p>
          <router-link :to="`/payroll?employee=${employee.id}`" class="btn btn-primary"
            >Generate Payslip</router-link
          >
        </div>

        <div class="card p-3 mb-3">
          <h5>Leave Requests</h5>
          <ul>
            <li v-for="(lr, idx) in pendingLeaves" :key="idx">
              {{ lr.date }} — {{ lr.type }} — <strong>{{ lr.status }}</strong>
            </li>
            <li v-if="pendingLeaves.length === 0">No requests</li>
          </ul>
        </div>
      </div>
    </div>

    <div v-else class="alert alert-warning">Employee not found.</div>
  </div>
</template>

<script>
export default {
  props: ['id'],
  data() {
    return {
      employee: null,
      leave: { date: '', type: 'Annual Leave', notes: '' },
      message: '',
    }
  },
  computed: {
    netSalary() {
      if (!this.employee) return 0
      const gross = Number(this.employee.salary) || 0
      const tax = gross * 0.1 // example: 10% tax
      const other = gross * 0.02 // 2% other deductions
      return Math.round(gross - tax - other)
    },
    pendingLeaves() {
      return this.employee && this.employee.attendance && this.employee.attendance.leaveRecords
        ? this.employee.attendance.leaveRecords.filter((r) => r.status !== 'Approved')
        : []
    },
    recentAttendance() {
      return this.employee && this.employee.attendance && this.employee.attendance.logs
        ? [...this.employee.attendance.logs].slice(-5).reverse()
        : []
    },
    todaysAttendanceStatus() {
      const logs =
        (this.employee && this.employee.attendance && this.employee.attendance.logs) || []
      const today = new Date().toISOString().slice(0, 10)
      const found = logs.find((l) => l.date === today)
      if (!found) return 'Not checked in'
      if (found.checkIn && !found.checkOut) return 'Checked in'
      if (found.checkIn && found.checkOut) return 'Checked out'
      return 'N/A'
    },
  },
  methods: {
    loadEmployee() {
      const raw = localStorage.getItem('employees')
      const list = raw ? JSON.parse(raw) : []
      const e = list.find((x) => Number(x.id) === Number(this.id))
      if (e) {
        // ensure attendance.logs exists
        if (!e.attendance)
          e.attendance = { totalDays: 0, daysPresent: 0, daysAbsent: 0, leaveRecords: [], logs: [] }
        if (!Array.isArray(e.attendance.logs)) e.attendance.logs = []
      }
      this.employee = e
    },
    saveEmployeeToStorage() {
      const raw = localStorage.getItem('employees')
      const list = raw ? JSON.parse(raw) : []
      const idx = list.findIndex((x) => Number(x.id) === Number(this.employee.id))
      if (idx >= 0) {
        list[idx] = this.employee
        localStorage.setItem('employees', JSON.stringify(list))
      }
    },
    submitLeave() {
      const lr = {
        date: this.leave.date,
        type: this.leave.type,
        status: 'Pending',
        notes: this.leave.notes,
      }
      if (!this.employee.attendance.leaveRecords) this.employee.attendance.leaveRecords = []
      this.employee.attendance.leaveRecords.push(lr)
      this.saveEmployeeToStorage()
      this.message = 'Request submitted'
      setTimeout(() => (this.message = ''), 2500)
      // reset
      this.leave = { date: '', type: 'Annual Leave', notes: '' }
    },
    checkIn() {
      const today = new Date().toISOString().slice(0, 10)
      const logs = this.employee.attendance.logs || []
      let entry = logs.find((l) => l.date === today)
      if (!entry) {
        entry = { date: today, checkIn: new Date().toLocaleTimeString(), checkOut: null }
        logs.push(entry)
      } else {
        entry.checkIn = new Date().toLocaleTimeString()
      }
      this.employee.attendance.logs = logs
      this.saveEmployeeToStorage()
    },
    checkOut() {
      const today = new Date().toISOString().slice(0, 10)
      const logs = this.employee.attendance.logs || []
      let entry = logs.find((l) => l.date === today)
      if (!entry) {
        entry = { date: today, checkIn: null, checkOut: new Date().toLocaleTimeString() }
        logs.push(entry)
      } else {
        entry.checkOut = new Date().toLocaleTimeString()
      }
      this.employee.attendance.logs = logs
      this.saveEmployeeToStorage()
    },
  },
  mounted() {
    this.loadEmployee()
  },
  watch: {
    id() {
      this.loadEmployee()
    },
  },
}
</script>

<style scoped>
.container {
  max-width: 1100px;
}
.card {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}
.btn {
  min-width: 100px;
}
</style>
