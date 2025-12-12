<template>
  <div class="container py-3">
    <h2>HR Dashboard</h2>

    <div class="row gy-3">
      <div class="col-sm-6 col-md-3">
        <div class="card p-3">
          <h5>Total Employees</h5>
          <h3>{{ totalEmployees }}</h3>
        </div>
      </div>

      <div class="col-sm-6 col-md-3">
        <div class="card p-3">
          <h5>Departments</h5>
          <h3>{{ departmentsCount }}</h3>
        </div>
      </div>

      <div class="col-sm-6 col-md-3">
        <div class="card p-3">
          <h5>Avg Salary</h5>
          <h3>R {{ averageSalary.toLocaleString() }}</h3>
        </div>
      </div>

      <div class="col-sm-6 col-md-3">
        <div class="card p-3">
          <h5>Pending Leave Requests</h5>
          <h3>{{ pendingLeaves }}</h3>
        </div>
      </div>
    </div>

    <hr />

    <h5 class="mt-3">Pending Leave Requests</h5>
    <ul>
      <li v-for="(r, idx) in pendingList" :key="idx">
        {{ r.employeeName }} — {{ r.date }} — {{ r.type }}
        <button class="btn btn-sm btn-success ms-2" @click="approve(r)">Approve</button>
        <button class="btn btn-sm btn-danger ms-1" @click="reject(r)">Reject</button>
      </li>
      <li v-if="pendingList.length === 0">No pending requests</li>
    </ul>
  </div>
</template>

<script>
export default {
  data() {
    return {
      employees: []
    }
  },
  computed: {
    totalEmployees() {
      return this.employees.length;
    },
    departmentsCount() {
      return new Set(this.employees.map(e => e.department)).size;
    },
    averageSalary() {
      if (!this.employees.length) return 0;
      const sum = this.employees.reduce((s, e) => s + (Number(e.salary) || 0), 0);
      return Math.round(sum / this.employees.length);
    },
    pendingList() {
      const out = [];
      this.employees.forEach(e => {
        const leaves = (e.attendance && e.attendance.leaveRecords) || [];
        leaves.forEach(l => {
          if (l.status === 'Pending') {
            out.push({ employeeId: e.id, employeeName: e.firstName + ' ' + e.lastName, ...l });
          }
        });
      });
      return out;
    },
    pendingLeaves() {
      return this.pendingList.length;
    }
  },
  methods: {
    load() {
      const raw = localStorage.getItem('employees') || '[]';
      this.employees = JSON.parse(raw);
    },
    save() {
      localStorage.setItem('employees', JSON.stringify(this.employees));
    },
    approve(item) {
      const e = this.employees.find(x => x.id == item.employeeId);
      if (!e) return;
      const lr = e.attendance.leaveRecords.find(l => l.date === item.date && l.type === item.type && l.status === 'Pending');
      if (lr) lr.status = 'Approved';
      this.save();
      this.load();
    },
    reject(item) {
      const e = this.employees.find(x => x.id == item.employeeId);
      if (!e) return;
      const lr = e.attendance.leaveRecords.find(l => l.date === item.date && l.type === item.type && l.status === 'Pending');
      if (lr) lr.status = 'Rejected';
      this.save();
      this.load();
    }
  },
  mounted() {
    this.load();
  }
}
</script>

<style scoped>
.container { max-width: 1100px; }
</style>
