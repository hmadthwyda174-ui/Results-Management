
let students = [];

const studentForm = document.getElementById('student-form');
const studentsList = document.getElementById('students-list');
const mercyBtn = document.getElementById('mercy-btn');
const mercyReportContent = document.getElementById('mercy-report-content');


const totalEl = document.getElementById('total-students');
const passedEl = document.getElementById('passed-students');
const failedEl = document.getElementById('failed-students');


studentForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const name = document.getElementById('student-name').value.trim();
    const sub1 = Number(document.getElementById('sub1').value);
    const sub2 = Number(document.getElementById('sub2').value);
    const sub3 = Number(document.getElementById('sub3').value);
    const attendance = Number(document.getElementById('attendance').value);

    
    if (!name) {
        alert('يرجى إدخال اسم الطالب.');
        return;
    }

    const newStudent = {
        id: Date.now(),
        name,
        sub1,
        sub2,
        sub3,
        attendance,
        mercyApplied: false
    };

    students.push(newStudent);
    studentForm.reset();
    renderTable();
});


function getStudentStatus(student) {
    const isPassed = student.sub1 >= 50 && student.sub2 >= 50 && student.sub3 >= 50;
    if (student.mercyApplied && isPassed) {
        return { text: 'ناجح بالرأفة', class: 'badge-mercy', passed: true };
    }
    if (isPassed) {
        return { text: 'ناجح', class: 'badge-pass', passed: true };
    }
    return { text: 'راسب', class: 'badge-fail', passed: false };
}


function renderTable() {
    studentsList.innerHTML = '';

    if (students.length === 0) {
        studentsList.innerHTML = 
            <tr class="empty-row">
                <td colspan="7">لا يوجد طلاب مسجلون حالياً. ابدأ بإضافة طالب من الأعلى.</td>
            </tr>;
        updateStats(0, 0, 0);
        return;
    }

    let passedCount = 0;
    let failedCount = 0;

    students.forEach(student => {
        const status = getStudentStatus(student);
        if (status.passed) passedCount++;
        else failedCount++;

        const row = document.createElement('tr');
        row.innerHTML = 
            <td><strong>${student.name}</strong></td>
            <td style="color: ${student.sub1 < 50 ? 'red' : 'inherit'}">${student.sub1}</td>
            <td style="color: ${student.sub2 < 50 ? 'red' : 'inherit'}">${student.sub2}</td>
            <td style="color: ${student.sub3 < 50 ? 'red' : 'inherit'}">${student.sub3}</td>
            <td>${student.attendance}%</td>
            <td><span class="badge ${status.class}">${status.text}</span></td>
            <td><button class="delete-btn" onclick="deleteStudent(${student.id})">حذف</button></td>
        ;
        studentsList.appendChild(row);
    });

    updateStats(students.length, passedCount, failedCount);
}


function updateStats(total, passed, failed) {
    totalEl.textContent = total;
    passedEl.textContent = passed;
    failedEl.textContent = failed;
}
function deleteStudent(id) {
    students = students.filter(s => s.id !== id);
    renderTable();
}


mercyBtn.addEventListener('click', function() {
    if (students.length === 0) {
        mercyReportContent.innerHTML = <p class="placeholder-text" style="color: #dc2626;">لا يوجد طلاب لتطبيق لجنة الرأفة عليهم!</p>;
        return;
    }

    let reportHTML = '';
    let beneficiariesCount = 0;

    students.forEach(student => {
        const status = getStudentStatus(student);
    

        if (!status.passed) {
            
            const canPassSub1 = student.sub1 >= 50 || (student.sub1 >= 45 && student.sub1 < 50);
            const canPassSub2 = student.sub2 >= 50 || (student.sub2 >= 45 && student.sub2 < 50);
            const canPassSub3 = student.sub3 >= 50 || (student.sub3 >= 45 && student.sub3 < 50);

            if (student.attendance >= 75 && canPassSub1 && canPassSub2 && canPassSub3) {
                let addedMarks = 0;
                if (student.sub1 < 50) { addedMarks += (50 - student.sub1); student.sub1 = 50; }
                if (student.sub2 < 50) { addedMarks += (50 - student.sub2); student.sub2 = 50; }
                if (student.sub3 < 50) { addedMarks += (50 - student.sub3); student.sub3 = 50; }

                student.mercyApplied = true;
                beneficiariesCount++;

                reportHTML += 
                    <div class="report-item">
                        <strong>✅ تم قبول رأفة الطالب: ${student.name}</strong><br>
                        تم منحه <strong>${addedMarks}</strong> درجات رأفة لتصبح حالته (ناجح بالرأفة) نظراً لانتظام حضوره (${student.attendance}%).
                    </div>;
            } else {
                let reason = student.attendance < 75 
                    ? نسبة الحضور (${student.attendance}%) أقل من الحد الأدنى المطلوب (75%). 
                    : الدرجات الراسبة أقل من 45 وتحتاج أكثر من درجات الرأفة المسموحة.;
                
                reportHTML += 
                    <div class="report-item ineligible">
                        <strong>❌ لم تنطبق الشروط على الطالب: ${student.name}</strong><br>
                        السبب: ${reason}
                    </div>;
            }
        }
    });

    if (reportHTML === '') {
        reportHTML = <p class="placeholder-text" style="color: #16a34a;">جميع الطلاب المسجلين ناجحون بالفعل ولا يحتاجون إلى درجات رأفة.</p>;
    }

    mercyReportContent.innerHTML = reportHTML;
    renderTable(); 
});