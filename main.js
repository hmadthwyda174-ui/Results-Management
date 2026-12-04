class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  #checkNumber(value, label) {
    if (value === "" || value === null || value === undefined) {
      throw new Error(`حقل ${label} فارغ، من فضلك أدخل قيمة`);
    }
    const num = Number(value);
    if (isNaN(num)) {
      throw new Error(`${label} يجب أن يكون رقماً`);
    }
    if (num < 0 || num > 100) {
      throw new Error(`${label} يجب أن تكون بين 0 و 100`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("من فضلك أدخل اسم الطالب");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = this.#checkNumber(value, "درجة المادة الأولى"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = this.#checkNumber(value, "درجة المادة الثانية"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = this.#checkNumber(value, "درجة المادة الثالثة"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = this.#checkNumber(value, "نسبة الحضور"); }

  getAverage() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

addBtn.onclick = function () {
  errorBox.innerHTML = "";

  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    showStudents();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
  } catch (error) {
    errorBox.innerHTML = error.message;
  }
};

function showStudents() {
  let html = "<ul>";
  studentsList.forEach(function (s) {
    html += `<li>${s.name} - المتوسط: ${s.getAverage().toFixed(1)}</li>`;
  });
  html += "</ul>";
  studentsBox.innerHTML = html;
}

mercyBtn.onclick = function () {
  const strugglingStudents = studentsList.filter(function (s) {
    const avg = s.getAverage();
    return avg >= 40 && avg <= 49;
  });

  const newAverages = strugglingStudents.map(function (s) {
    return s.getAverage() + 5;
  });

  let generalAverage = 0;
  if (newAverages.length > 0) {
    const total = newAverages.reduce(function (sum, avg) {
      return sum + avg;
    }, 0);
    generalAverage = total / newAverages.length;
  }

  if (strugglingStudents.length === 0) {
    reportBox.innerHTML = `<p class="mb-0">لا يوجد طلاب متعثرون حالياً، لم تُطبَّق الرأفة على أحد.</p>`;
    return;
  }

  const names = strugglingStudents.map(function (s, i) {
    return `<li>${s.name} (بعد الرأفة: ${newAverages[i].toFixed(1)})</li>`;
  }).join("");

  reportBox.innerHTML = `
    <div class="report-item">
      <p><strong>عدد الطلاب المتعثرين:</strong> ${strugglingStudents.length}</p>
      <p class="mb-1"><strong>أسماؤهم:</strong></p>
      <ul>${names}</ul>
      <p class="mb-0"><strong>المتوسط العام بعد الرأفة:</strong> ${generalAverage.toFixed(1)}</p>
    </div>
  `;
};
