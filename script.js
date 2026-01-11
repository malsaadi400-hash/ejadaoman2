let teachersDB = JSON.parse(localStorage.getItem('teachers_db')) || [];

const techTitles = [
    "تحصيل الطلبة في الأعمال الصفية وغير الصفية",
    "التقدم الدراسي للطلبة بما فيهم ذوي الإعاقة والاحتياجات التعليمية",
    "تطبيق مهارات التعلم ( الذاتي – التعاوني – الرقمي – التفكير العليا ) وربطها بالواقع",
    "تمسك الطلبة بالهوية العمانية والقيم الإنسانية",
    "متابعة جوانب الأمن والسلامة والنظافة في بيئة التعلم",
    "تخطيط المنهاج الدراسي لتحقيق نواتج التعلم",
    "فاعلية الإدارة الصفية",
    "توظيف استراتيجيات التدريس الفعالة",
    "تفعيل المصادر والموارد التعليمية",
    "توظيف أساليب تقويم متنوعة",
    "توظيف التقويم الذاتي والتطوير المهني في تحسين الأداء",
    "تطبيق السياسات والأنظمة واللوائح المنظمة للعمل",
    "تنفيذ مبادرات وانشطة تربوية في المجتمع المدرسي"
];

window.onload = () => {
    renderTeachersList();
    updateAll();
    setupExcelImport();
};

function renderTeachersList() {
    const list = document.getElementById('teachersList');
    const quickAccess = document.getElementById('quickAccessBody');
    
    list.innerHTML = teachersDB.map(t => `<option value="${t.name}">`).join('');
    
    quickAccess.innerHTML = teachersDB.map((t, index) => {
        const score = t.lastScore || 0;
        const ratingClass = "rating-" + (t.lastRating || "بدون-تقييم").replace(/\s/g, '-');
        return `
            <tr class="hover:bg-blue-50 transition-colors cursor-pointer border-b">
                <td class="p-2 text-right font-bold text-blue-800" onclick="selectTeacherByIndex(${index})">${t.name}</td>
                <td class="p-2" onclick="selectTeacherByIndex(${index})">${t.id || '-'}</td>
                <td class="p-2 font-black" onclick="selectTeacherByIndex(${index})">${score.toFixed(2)}%</td>
                <td class="p-2 ${ratingClass}" onclick="selectTeacherByIndex(${index})">${t.lastRating || 'بدون تقييم'}</td>
                <td class="p-2">
                    <button onclick="deleteTeacher(${index})" class="text-red-600 hover:text-red-900" title="حذف">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function selectTeacherByIndex(index) {
    const t = teachersDB[index];
    if(t) {
        document.getElementById('teacherSearch').value = t.name || "";
        document.getElementById('jobId').value = t.id || "";
        document.getElementById('subject').value = t.subject || "";
        document.getElementById('phone').value = t.phone || "";
        if(t.year) document.getElementById('academicYear').value = t.year;
        if(t.evalYear) document.getElementById('evaluationYear').value = t.evalYear;
        updateAll();
    }
}

function saveCurrentEvaluation() {
    const name = document.getElementById('teacherSearch').value.trim();
    const id = document.getElementById('jobId').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const year = document.getElementById('academicYear').value;
    const evalYear = document.getElementById('evaluationYear').value;
    
    if(!name) return alert("يرجى إدخال اسم المعلم أولاً");

    const scoreText = document.getElementById('pdf_total').innerText;
    const score = parseFloat(scoreText);
    const rating = document.getElementById('pdf_rating').innerText;

    const index = teachersDB.findIndex(t => t.name === name);
    if(index !== -1) {
        teachersDB[index].id = id;
        teachersDB[index].subject = subject;
        teachersDB[index].phone = phone;
        teachersDB[index].year = year;
        teachersDB[index].evalYear = evalYear;
        teachersDB[index].lastScore = score;
        teachersDB[index].lastRating = rating;
    } else {
        teachersDB.push({
            name, id, subject, phone, year, evalYear,
            lastScore: score,
            lastRating: rating
        });
    }

    localStorage.setItem('teachers_db', JSON.stringify(teachersDB));
    renderTeachersList();
    alert(`تم حفظ بيانات وتقييم المعلم: ${name} بنجاح.`);
}

function deleteTeacher(index) {
    if(confirm('هل أنت متأكد من حذف هذا المعلم؟')) {
        teachersDB.splice(index, 1);
        localStorage.setItem('teachers_db', JSON.stringify(teachersDB));
        renderTeachersList();
    }
}

function clearAllTeachers() {
    if(confirm('سيتم حذف جميع المعلمين، هل أنت متأكد؟')) {
        teachersDB = [];
        localStorage.setItem('teachers_db', JSON.stringify(teachersDB));
        renderTeachersList();
    }
}

// Helper: render search results into a container
function renderSearchResults(results, containerId) {
    const c = document.getElementById(containerId);
    if(!c) return;
    if(!results || results.length === 0) { c.classList.add('hidden'); c.innerHTML = ''; return; }
    c.innerHTML = results.map(t => `
        <div class="p-2 hover:bg-gray-100 cursor-pointer" onclick="selectTeacherFromSearch('${t.name.replace(/'/g, "\\'")}')">
            <div class="font-bold text-sm">${t.name}</div>
            <div class="text-xs text-gray-500">${t.id || ''} • ${t.subject || ''} • ${t.phone || ''}</div>
        </div>
    `).join('');
    c.classList.remove('hidden');
}

function clearAllSearchResults() {
    ['searchResults_name','searchResults_id','searchResults_subject','searchResults_phone'].forEach(id => {
        const el = document.getElementById(id);
        if(el) { el.classList.add('hidden'); el.innerHTML = ''; }
    });
}

function selectTeacherFromSearch(name) {
    const t = teachersDB.find(x => x.name === name);
    if(!t) return alert('المعلم غير موجود.');
    // Fill core fields only (حسب طلبك: الاسم/الرقم/المادة/الهاتف)
    document.getElementById('teacherSearch').value = t.name || '';
    document.getElementById('jobId').value = t.id || '';
    document.getElementById('subject').value = t.subject || '';
    document.getElementById('phone').value = t.phone || '';
    // لا نغيّر academicYear/evalYear تلقائياً هنا (كما طلبت)
    clearAllSearchResults();
    updateAll();
}

function performFieldSearch(field, inputId) {
    const q = (document.getElementById(inputId).value || '').toString().trim().toLowerCase();
    if(!q) return alert('يرجى إدخال قيمة للبحث');
    let matches = [];
    if(field === 'name') matches = teachersDB.filter(t => (t.name || '').toLowerCase().includes(q));
    else if(field === 'id') matches = teachersDB.filter(t => (t.id || '').toString().toLowerCase().includes(q));
    else if(field === 'subject') matches = teachersDB.filter(t => (t.subject || '').toLowerCase().includes(q));
    else if(field === 'phone') matches = teachersDB.filter(t => (t.phone || '').toLowerCase().includes(q));

    if(matches.length === 0) return alert('لم يتم العثور على نتائج.');
    // If exactly one match, autofill core fields immediately
    if(matches.length === 1) {
        const t = matches[0];
        document.getElementById('teacherSearch').value = t.name || '';
        document.getElementById('jobId').value = t.id || '';
        document.getElementById('subject').value = t.subject || '';
        document.getElementById('phone').value = t.phone || '';
        clearAllSearchResults();
        updateAll();
        return;
    }
    // Otherwise show suggestions in the relevant container
    const containerMap = {name: 'searchResults_name', id: 'searchResults_id', subject: 'searchResults_subject', phone: 'searchResults_phone'};
    renderSearchResults(matches, containerMap[field]);
}

// Enhanced autoFill: on typing, if a single (or strong partial) match exists, fill core fields; otherwise show suggestions
function autoFillTeacherData(searchType) {
    const val = (searchType === 'name') ? (document.getElementById('teacherSearch').value || '').trim()
              : (searchType === 'id') ? (document.getElementById('jobId').value || '').toString().trim()
              : (searchType === 'subject') ? (document.getElementById('subject').value || '').trim()
              : (searchType === 'phone') ? (document.getElementById('phone').value || '').trim()
              : '';
    if(!val) { // clear suggestions
        if(searchType === 'name') renderSearchResults([], 'searchResults_name');
        if(searchType === 'id') renderSearchResults([], 'searchResults_id');
        if(searchType === 'subject') renderSearchResults([], 'searchResults_subject');
        if(searchType === 'phone') renderSearchResults([], 'searchResults_phone');
        updateAll();
        return;
    }
    const q = val.toLowerCase();
    let matches = [];
    if(searchType === 'name') matches = teachersDB.filter(t => (t.name || '').toLowerCase().includes(q));
    if(searchType === 'id') matches = teachersDB.filter(t => (t.id || '').toString().toLowerCase().includes(q));
    if(searchType === 'subject') matches = teachersDB.filter(t => (t.subject || '').toLowerCase().includes(q));
    if(searchType === 'phone') matches = teachersDB.filter(t => (t.phone || '').toLowerCase().includes(q));

    // If single close match where name starts with value or id exact, fill core fields
    if(matches.length === 1 || (matches.length > 0 && searchType === 'name' && matches[0].name.toLowerCase().startsWith(q) && matches[0].name.toLowerCase() === q)) {
        const t = matches[0];
        document.getElementById('jobId').value = t.id || '';
        document.getElementById('subject').value = t.subject || '';
        document.getElementById('phone').value = t.phone || '';
        // don't change academicYear/evalYear here
        renderSearchResults([], 'searchResults_name');
    } else {
        // Show suggestions (do not auto-change other fields)
        if(searchType === 'name') renderSearchResults(matches, 'searchResults_name');
        if(searchType === 'id') renderSearchResults(matches, 'searchResults_id');
        if(searchType === 'subject') renderSearchResults(matches, 'searchResults_subject');
        if(searchType === 'phone') renderSearchResults(matches, 'searchResults_phone');
    }
    updateAll();
}

// Close suggestions when clicking outside (fixed mapping to inputs)
document.addEventListener('click', (e) => {
    const containers = ['searchResults_name','searchResults_id','searchResults_subject','searchResults_phone'];
    const map = { searchResults_name: 'teacherSearch', searchResults_id: 'jobId', searchResults_subject: 'subject', searchResults_phone: 'phone' };
    containers.forEach(id => {
        const el = document.getElementById(id);
        const anchor = document.getElementById(map[id]);
        if(!el) return;
        if(!el.classList.contains('hidden')) {
            if(!el.contains(e.target) && !(anchor && anchor.contains(e.target))) {
                el.classList.add('hidden');
            }
        }
    });
});

function updateAll() {
    const currentYear = document.getElementById('academicYear').value;
    const evalYear = document.getElementById('evaluationYear').value;
    document.getElementById('screen_selected_year').innerText = evalYear + " م";

    const techInputs = document.querySelectorAll('.tech-item');
    let techSum = 0;
    techInputs.forEach(input => {
        let val = parseFloat(input.value) || 4;
        if(val < 1) val = 1; if(val > 4) val = 4;
        techSum += (5 - val);
    });
    const techFinal = (techSum / 52) * 75;
    document.getElementById('tech_final_display').innerText = techFinal.toFixed(2);

    // حساب متوسط الحضور من الشهور الـ 12 (نسب مئوية)
    let totalPercentage = 0;
    
    for(let i = 1; i <= 12; i++) {
        const monthPercent = parseFloat(document.getElementById('month_' + i).value) || 0;
        totalPercentage += monthPercent;
    }
    
    const attendanceAverage = totalPercentage / 12;
    document.getElementById('attendance_average').innerText = attendanceAverage.toFixed(2);
    
    // استخدام المتوسط كقيمة من 100 للحضور
    const adm1 = attendanceAverage;
    const adm2 = parseFloat(document.getElementById('adm_2').value) || 0;
    const adm3 = parseFloat(document.getElementById('adm_3').value) || 0;
    
    const adminTotal100 = ((adm1 + adm2 + adm3) / 214) * 100;
    document.getElementById('adm_total_100').innerText = adminTotal100.toFixed(2);
    const adminFinal = (adminTotal100 / 100) * 10;
    document.getElementById('adm_final_display').innerText = adminFinal.toFixed(2);

    const d1 = parseFloat(document.getElementById('dev_1').value) || 0;
    const d2 = parseFloat(document.getElementById('dev_2').value) || 0;
    const d3 = parseFloat(document.getElementById('dev_3').value) || 0;
    const devFinal = d1 + d2 + d3;
    document.getElementById('dev_final_display').innerText = devFinal.toFixed(2);

    const total = techFinal + adminFinal + devFinal;
    const finalScore = Math.min(100, total);
    
    document.getElementById('screen_total_percent').innerText = finalScore.toFixed(2) + "%";
    document.getElementById('pdf_total').innerText = finalScore.toFixed(2) + "%";

    let rat = "يحتاج تدخل سريع";
    if(finalScore >= 90) rat = "ممتاز";
    else if(finalScore >= 80) rat = "جيد جدا";
    else if(finalScore >= 70) rat = "جيد";
    else if(finalScore >= 60) rat = "مقبول";
    
    document.getElementById('screen_final_rating').innerText = rat;
    document.getElementById('pdf_rating').innerText = rat;

    document.getElementById('pdf_name').innerText = document.getElementById('teacherSearch').value || '.......';
    document.getElementById('pdf_id').innerText = document.getElementById('jobId').value || '.......';
    document.getElementById('pdf_subject').innerText = document.getElementById('subject').value || '.......';
    document.getElementById('pdf_year').innerText = currentYear + " م";
    document.getElementById('pdf_eval_year').innerText = evalYear + " م";

    let html = `<tr><td rowspan="14" class="font-bold bg-gray-50 text-blue-900">المحور الفني (75%)</td><td colspan="2" class="bg-gray-100 font-bold">البنود الإشرافية</td><td rowspan="14" class="font-black text-blue-800">${techFinal.toFixed(2)}%</td></tr>`;
    techInputs.forEach((input, i) => {
        html += `<tr><td class="text-right pr-2 text-[8px] leading-tight">${techTitles[i]}</td><td class="font-bold">${input.value}</td></tr>`;
    });
    const monthsData = [];
    for(let i = 1; i <= 12; i++) {
        monthsData.push(parseFloat(document.getElementById('month_' + i).value).toFixed(1) + '%');
    }
    html += `<tr><td rowspan="3" class="font-bold text-emerald-900">الإداري (10%)</td><td class="text-[8px]">الحضور الشهري % (12 شهر)</td><td class="font-bold text-[7px]">${monthsData.join('|')}</td><td rowspan="3" class="font-black text-emerald-800">${adminFinal.toFixed(2)}%</td></tr>`;
    html += `<tr><td>متوسط الحضور / الطابور والاحتياط / المناوبة</td><td class="font-bold">${adm1.toFixed(2)}|${adm2}|${adm3}</td></tr>`;
    html += `<tr><td colspan="2" class="text-[8px] italic">النسبة الكلية: ${adminTotal100.toFixed(2)}%</td></tr>`;
    html += `<tr><td class="font-bold text-orange-900">التطوير (15%)</td><td>أثر | ابتكار | مبادرة</td><td class="font-bold">${d1}|${d2}|${d3}</td><td class="font-black text-orange-800">${devFinal.toFixed(2)}%</td></tr>`;
    document.getElementById('pdf_table_body').innerHTML = html;
}

function setupExcelImport() {
    document.getElementById('excelUpload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            const workbook = XLSX.read(new Uint8Array(event.target.result), { type: 'array' });
            const json = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
            const imported = json.map(row => ({
                name: (row['الاسم'] || row['Name'] || "").toString(),
                id: (row['الرقم الوظيفي'] || row['ID'] || "").toString(),
                subject: (row['المادة'] || row['Subject'] || "").toString(),
                phone: (row['الهاتف'] || row['Phone'] || "").toString(),
                year: document.getElementById('academicYear').value,
                evalYear: document.getElementById('evaluationYear').value,
                lastScore: 0, lastRating: "بدون تقييم"
            })).filter(i => i.name);
            teachersDB = [...teachersDB, ...imported];
            localStorage.setItem('teachers_db', JSON.stringify(teachersDB));
            renderTeachersList();
            alert("تم الاستيراد بنجاح");
        };
        reader.readAsArrayBuffer(file);
    });
}

function printReport() { window.print(); }

async function exportToPDF() {
    // Use the browser print dialog to export to PDF. print.css ensures only the report content is printed.
    // Keeping this function async preserves compatibility with any code that awaits it.
    window.print();
}

function sendWhatsApp() {
    const phone = document.getElementById('phone').value;
    const name = document.getElementById('pdf_name').innerText;
    const score = document.getElementById('pdf_total').innerText;
    const evalYear = document.getElementById('pdf_eval_year').innerText;
    
    if(!phone || phone === ".......") {
        alert("رقم الواتساب غير متوفر.");
        return;
    }
    
    const cleanPhone = phone.replace(/\D/g, '');
    if(!cleanPhone) {
        alert("رقم الهاتف غير صالح.");
        return;
    }
    
    const msg = `الأستاذ ${name}، تم رصد تقييمكم في منظومة إجادة لعام ${evalYear} بنسبة (${score}). مع التحية.`;
    const encodedMsg = encodeURIComponent(msg);
    const whatsappURL = `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
    
    // محاولة فتح في نافذة جديدة
    try {
        const newWindow = window.open(whatsappURL, '_blank', 'noopener,noreferrer');
        if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
            // إذا تم حظر النافذة، استخدم location.href
            window.location.href = whatsappURL;
        }
    } catch (e) {
        // في حالة حدوث خطأ، استخدم location.href مباشرة
        window.location.href = whatsappURL;
    }
}
