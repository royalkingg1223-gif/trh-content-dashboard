import { ensureDefaults } from './db.js';

const DEPARTMENTS = [
  {
    id: 'sexology',
    name: 'Sexology',
    lead_doctor: 'Sexology Care Team',
    accent_color: '#0F766E',
    monthly_reel_target: 25,
    monthly_long_target: 4,
    sort_order: 1
  },
  {
    id: 'gynecology',
    name: 'Gynecology',
    lead_doctor: 'Gynecology Care Team',
    accent_color: '#0369A1',
    monthly_reel_target: 25,
    monthly_long_target: 4,
    sort_order: 2
  },
  {
    id: 'general',
    name: 'General Medicine',
    lead_doctor: 'General Medicine Team',
    accent_color: '#4338CA',
    monthly_reel_target: 25,
    monthly_long_target: 4,
    sort_order: 3
  },
  {
    id: 'orthopedic',
    name: 'Orthopedic',
    lead_doctor: 'Orthopedic Care Team',
    accent_color: '#B45309',
    monthly_reel_target: 25,
    monthly_long_target: 4,
    sort_order: 4
  }
];

function buildAccounts() {
  const accounts = [];
  for (const dept of DEPARTMENTS) {
    const slug = dept.id;
    accounts.push(
      {
        id: `${slug}-youtube`,
        department_id: slug,
        platform: 'youtube',
        account_role: 'youtube_channel',
        label: 'YouTube Channel',
        handle: `@TRH_${slug}_YT`,
        profile_url: `https://www.youtube.com/@TRH_${slug}_YT`,
        automation_method: 'YouTube Data API v3'
      },
      {
        id: `${slug}-ig-personal`,
        department_id: slug,
        platform: 'instagram',
        account_role: 'ig_personal',
        label: 'Instagram (Personal)',
        handle: `@dr.${slug}.trh`,
        profile_url: `https://www.instagram.com/dr.${slug}.trh/`,
        automation_method: 'Grok Bot Browser Sync'
      },
      {
        id: `${slug}-ig-dept`,
        department_id: slug,
        platform: 'instagram',
        account_role: 'ig_department',
        label: 'Instagram (Department)',
        handle: `@trh.${slug}.care`,
        profile_url: `https://www.instagram.com/trh.${slug}.care/`,
        automation_method: 'Meta Graph API'
      },
      {
        id: `${slug}-facebook`,
        department_id: slug,
        platform: 'facebook',
        account_role: 'facebook_page',
        label: 'Facebook Page',
        handle: `TRH ${dept.name}`,
        profile_url: `https://www.facebook.com/trh.${slug}`,
        automation_method: 'Meta Graph API'
      }
    );
  }
  return accounts;
}

const TOPICS_BY_DEPT = {
  sexology: {
    reels: [
      '5 Common Myths About Men’s Hormonal Health',
      'Stress, Sleep & Stamina: What Clinical Data Shows',
      'Pelvic Floor Exercises Explained for Beginners',
      'When to Consult a Sexologist vs General Physician',
      'Pre-Marital Health Checkup Checklist',
      'Lifestyle Factors Behind Low Energy & Fatigue',
      'Understanding Evidence-Based Erectile Care',
      'Premature Fatigue & Anxiety Cycle Explained',
      'Nutrition Habits That Support Vascular Wellness',
      'How Diabetes Impacts Intimate Health Silently',
      'Confidential Tele-Consultation: What to Expect',
      'Myths vs Facts: Over-the-Counter Supplements',
      'Blood Flow & Cardio Exercise Connection',
      'Thyroid Screening and Hormonal Balance',
      'Questions Patients Hesitate to Ask in Clinic',
      'Post-Recovery Timeline After Guided Therapy',
      'Alcohol, Smoking & Microcirculation Effects',
      'Understanding Testosterone Lab Ranges Properly',
      'Couple Communication Tips Around Treatment',
      'Preventive Annual Wellness Screening Guide',
      'How Medication Side Effects Affect Vitality',
      'Evidence-Based Approach to Performance Anxiety',
      'Hydration, Micronutrients & Endocrine Support',
      'First Clinic Visit: Privacy & Evaluation Steps',
      'Monthly Recap: Top 3 Patient Questions Answered'
    ],
    long: [
      'Complete Guide to Hormonal & Vascular Evaluation at TRH',
      'Evidence-Based Sexual Wellness: Separating Clinic Facts from Myths',
      'How Chronic Stress & Metabolic Health Intersect',
      'Inside a Confidential TRH Consultation: Step-by-Step Walkthrough'
    ]
  },
  gynecology: {
    reels: [
      'PCOS Early Signs Every Woman Should Track',
      'Iron Deficiency vs Fatigue: Lab Tests That Matter',
      'Cycle Tracking: Normal Variation vs Red Flags',
      'First Trimester Nutrition & Folate Essentials',
      'Understanding Endometriosis Beyond Period Pain',
      'HPV Vaccination Timing & Preventive Screening',
      'Gestational Diabetes Diet Tips from TRH Care',
      'Fibroids Explained: When Observation Is Enough',
      'Postpartum Pelvic Recovery Milestones',
      'Thyroid Health During Pregnancy Planning',
      'Myths About Hormonal Contraception Cleared Up',
      'Perimenopause Symptoms You Shouldn’t Ignore',
      'Choosing Safe Skincare During Pregnancy',
      'UTI Prevention Habits Backed by Doctors',
      'Preconception Checkup: 4 Tests Before Planning',
      'Breast Self-Exam Awareness & Checkup Schedule',
      'Managing PCOS Insulin Resistance Through Meals',
      'Post-C-Section Movement & Recovery Timeline',
      'Vitamin D & Bone Density for Women Over 30',
      'How Stress Hormones Shift Ovulation Cycles',
      'Anemia Signs Often Missed in Working Women',
      'Minimally Invasive Laparoscopy Overview',
      'Questions to Bring to Your Annual Checkup',
      'Cervical Screening: Pap Smear Age Guidelines',
      'Monthly Q&A: Top Gynecology Concerns Addressed'
    ],
    long: [
      'PCOS Comprehensive Management: Diagnosis, Nutrition & Care Plan',
      'Pregnancy Planning & First-Trimester Care Roadmap',
      'Endometriosis & Chronic Pelvic Pain: Modern Treatment Options',
      'Women’s Preventive Screening Guide Across Every Decade'
    ]
  },
  general: {
    reels: [
      'Seasonal Viral Fever vs Bacterial Infection Signs',
      'Reading Your Complete Blood Count (CBC) Report',
      'BP Monitoring at Home: Avoiding Common Errors',
      'Fasting Blood Sugar vs HbA1c Explained Clearly',
      'Morning Hydration & Kidney Health Basics',
      'Vitamin B12 Deficiency Symptoms in Vegetarians',
      'Cholesterol Numbers: LDL, HDL & Triglycerides',
      'How Much Daily Walking Improves Metabolic Health',
      'Acid Reflux vs Cardiac Discomfort Red Flags',
      'Safe Fever Management Without Over-Medicating',
      'Annual Preventive Health Panel After Age 30',
      'Sleep Hygiene Habits for Blood Pressure Control',
      'Fatty Liver Grade 1: Reversing Early Changes',
      'Recognizing Dehydration Early in Busy Schedules',
      'Antibiotic Stewardship: Why Finishing Courses Matters',
      'Thyroid TSH Levels: When Medication Is Needed',
      'Managing Workplace Stress & Cortisol Spikes',
      'Gut Microbiome & Everyday Fiber Targets',
      'Monsoon & Winter Respiratory Care Checklist',
      'Pre-Travel Vaccination & Medical Kit Tips',
      'Understanding Liver Function Test (LFT) Markers',
      'Warning Signs of Silent Hypertension',
      'Balanced Indian Plate for Steady Blood Glucose',
      'When to Visit Urgent Care vs Routine OPD',
      'Monthly Preventive Medicine Takeaways'
    ],
    long: [
      'Annual Health Checkup Decoded: How to Read Your Lab Panel',
      'Reversing Early Metabolic Syndrome & Fatty Liver Naturally',
      'Hypertension & Diabetes Prevention: Daily Clinical Routine',
      'Seasonal Immunity, Fever Care & When to Escalate to OPD'
    ]
  },
  orthopedic: {
    reels: [
      'Desk Posture Fixes for Cervical Neck Stiffness',
      'Knee Osteoarthritis: Early Signs & Joint Care',
      'ACL Injury Prevention Warmup for Weekend Sports',
      'Lower Back Pain: Mechanical Strain vs Sciatica',
      'Calcium vs Vitamin D3 for Stronger Bones',
      'Proper Footwear Tips for Plantar Fasciitis Relief',
      'Frozen Shoulder Mobility Exercises Demonstrated',
      'Ice vs Heat Therapy: Which One to Use When',
      'Meniscus Tear Symptoms You Shouldn’t Walk Off',
      'Ergonomic Chair Setup in 60 Seconds',
      'Post-Fracture Physiotherapy Milestones',
      'Carpal Tunnel Stretches for Heavy Keyboard Users',
      'Osteoporosis Screening for Adults Over 50',
      'Safe Squat Form Without Overloading Knees',
      'Tennis Elbow Relief & Tendon Load Management',
      'Why Morning Joint Stiffness Lasts Over 30 Minutes',
      'When Knee Pain Needs an X-Ray vs MRI',
      'Spine-Safe Way to Lift Heavy Groceries',
      'Vitamin D Deficiency & Muscle Cramping Link',
      'Ankle Sprain Rehab Beyond Rest and Ice',
      'Preparation Checklist Before Knee Arthroscopy',
      'Hip Mobility Drills for Long Commuters',
      'Bone Healing Nutrition After Orthopedic Surgery',
      'Myths About Cracking Knuckles & Back Pain',
      'Monthly Joint & Spine Care Summary'
    ],
    long: [
      'Knee Pain & Osteoarthritis: Non-Surgical vs Surgical Pathways',
      'Spine Health & Sciatica Relief: Diagnosis to Rehab Guide',
      'Sports Ligament Injuries (ACL/Meniscus): Recovery Timeline',
      'Bone Density, Ergonomics & Joint Longevity Masterclass'
    ]
  }
};

function buildSampleUrl(account, itemId) {
  const shortCode = itemId.replace(/[^A-Za-z0-9]/g, '').slice(-8).toLowerCase();
  if (account.platform === 'youtube') {
    return account.role === 'long_video'
      ? `https://www.youtube.com/watch?v=trh${shortCode}`
      : `https://www.youtube.com/shorts/trh${shortCode}`;
  }
  if (account.platform === 'instagram') {
    return `https://www.instagram.com/reel/C_${shortCode}/`;
  }
  return `https://www.facebook.com/watch/?v=99${shortCode}`;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function seedIfEmpty(db) {
  ensureDefaults(db);

  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM departments').get();
  if (countRow.cnt > 0) {
    return false;
  }

  const accounts = buildAccounts();
  const insertDept = db.prepare(`
    INSERT INTO departments (id, name, lead_doctor, accent_color, monthly_reel_target, monthly_long_target, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAccount = db.prepare(`
    INSERT INTO accounts (id, department_id, platform, account_role, label, handle, profile_url, automation_method, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  const insertItem = db.prepare(`
    INSERT INTO content_items (
      id, month_key, week_of_month, department_id, account_id, format, title, topic_category,
      scheduled_at, status, posted_url, posted_at, link_verified, bot_notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertLog = db.prepare(`
    INSERT INTO webhook_logs (received_at, content_id, account_id, platform, status, posted_url, payload_json, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const d of DEPARTMENTS) {
      insertDept.run(d.id, d.name, d.lead_doctor, d.accent_color, d.monthly_reel_target, d.monthly_long_target, d.sort_order);
    }

    for (const a of accounts) {
      insertAccount.run(a.id, a.department_id, a.platform, a.account_role, a.label, a.handle, a.profile_url, a.automation_method);
    }

    const months = ['2026-11', '2026-12'];
    const roleCycleReels = ['ig_personal', 'ig_department', 'ig_personal', 'ig_department', 'youtube_channel', 'facebook_page'];
    const topicCategories = ['Treatment Explainer', 'Myth Busting', 'Doctor Q&A', 'Patient Education'];
    const nowIso = '2026-12-02T12:00:00+05:30';

    for (const monthKey of months) {
      const [yearStr, monthStr] = monthKey.split('-');
      const maxDay = monthKey === '2026-11' ? 30 : 31;

      DEPARTMENTS.forEach((dept, deptIdx) => {
        const deptAccounts = accounts.filter((a) => a.department_id === dept.id);
        const byRole = Object.fromEntries(deptAccounts.map((a) => [a.account_role, a]));
        const deptTopics = TOPICS_BY_DEPT[dept.id];

        // 25 reels/shorts per department per month (combining Personal + Department IG + YT Shorts + FB)
        for (let i = 0; i < 25; i++) {
          const day = Math.min(maxDay, Math.floor((i * (maxDay - 1)) / 24) + 1);
          const weekOfMonth = Math.min(4, Math.ceil(day / 7));
          const role = roleCycleReels[(i + deptIdx) % roleCycleReels.length];
          const account = byRole[role];
          const format = account.platform === 'youtube' ? 'short' : 'reel';
          const hour = 10 + ((deptIdx * 2 + (i % 4) * 2) % 10);
          const scheduledAt = `${yearStr}-${monthStr}-${pad2(day)}T${pad2(hour)}:30:00+05:30`;
          const itemId = `TRH-${yearStr}${monthStr}-${dept.id.slice(0, 3).toUpperCase()}-R${pad2(i + 1)}`;

          let status = 'scheduled';
          let postedUrl = null;
          let postedAt = null;
          let linkVerified = 0;
          let botNotes = 'Scheduled for publishing window';

          if (monthKey === '2026-11') {
            status = 'posted';
            postedUrl = buildSampleUrl({ ...account, role: format }, itemId);
            postedAt = `${yearStr}-${monthStr}-${pad2(day)}T${pad2(hour)}:32:14+05:30`;
            linkVerified = 1;
            botNotes = 'Published on schedule';
          } else {
            // Current month: 2026-12 (current date 2026-12-02 12:12 IST)
            if (day === 1 || (day === 2 && hour < 12)) {
              if (dept.id === 'general' && i === 0) {
                status = 'failed';
                botNotes = 'Rescheduled for next available publishing slot';
              } else {
                status = 'posted';
                postedUrl = buildSampleUrl({ ...account, role: format }, itemId);
                postedAt = `${yearStr}-${monthStr}-${pad2(day)}T${pad2(hour)}:31:42+05:30`;
                linkVerified = 1;
                botNotes = 'Published on schedule';
              }
            } else if (day === 2 && hour >= 12) {
              status = 'queued';
              botNotes = 'Ready for today’s publishing window';
            }
          }

          insertItem.run(
            itemId,
            monthKey,
            weekOfMonth,
            dept.id,
            account.id,
            format,
            deptTopics.reels[i],
            topicCategories[(i + deptIdx) % topicCategories.length],
            scheduledAt,
            status,
            postedUrl,
            postedAt,
            linkVerified,
            botNotes,
            nowIso,
            nowIso
          );
        }

        // 4 Long Videos per department per month (1 per week = 16 overall per month)
        for (let w = 0; w < 4; w++) {
          const day = Math.min(maxDay, w * 7 + 2 + deptIdx); // Spread across Week 1..4
          const account = byRole.youtube_channel;
          const hour = 17 + (deptIdx % 3);
          const scheduledAt = `${yearStr}-${monthStr}-${pad2(day)}T${pad2(hour)}:00:00+05:30`;
          const itemId = `TRH-${yearStr}${monthStr}-${dept.id.slice(0, 3).toUpperCase()}-L0${w + 1}`;

          let status = 'scheduled';
          let postedUrl = null;
          let postedAt = null;
          let linkVerified = 0;
          let botNotes = `Week ${w + 1} Long Video slot`;

          if (monthKey === '2026-11' || (monthKey === '2026-12' && day <= 2 && deptIdx === 0)) {
            status = 'posted';
            postedUrl = buildSampleUrl({ ...account, role: 'long_video' }, itemId);
            postedAt = `${yearStr}-${monthStr}-${pad2(day)}T${pad2(hour)}:03:09+05:30`;
            linkVerified = 1;
            botNotes = 'Published on schedule';
          } else if (monthKey === '2026-12' && day === 3) {
            status = 'queued';
            botNotes = `Week ${w + 1} Long Video ready for publishing window`;
          }

          insertItem.run(
            itemId,
            monthKey,
            w + 1,
            dept.id,
            account.id,
            'long_video',
            deptTopics.long[w],
            'Deep-Dive Explainer',
            scheduledAt,
            status,
            postedUrl,
            postedAt,
            linkVerified,
            botNotes,
            nowIso,
            nowIso
          );
        }
      });
    }

    // Seed 3 realistic webhook log entries so Agency Ops shows immediate audit visibility
    insertLog.run(
      '2026-12-01T10:31:42+05:30',
      'TRH-202612-SEX-R01',
      'sexology-ig-personal',
      'instagram',
      'matched_updated',
      'https://www.instagram.com/reel/C_12sexr01/',
      JSON.stringify({
        content_id: 'TRH-202612-SEX-R01',
        platform: 'instagram',
        status: 'posted',
        posted_url: 'https://www.instagram.com/reel/C_12sexr01/'
      }),
      'Updated item status to posted with real URL (0 ML tokens used)'
    );
    insertLog.run(
      '2026-12-02T17:03:09+05:30',
      'TRH-202612-SEX-L01',
      'sexology-youtube',
      'youtube',
      'matched_updated',
      'https://www.youtube.com/watch?v=trh12sexl01',
      JSON.stringify({
        content_id: 'TRH-202612-SEX-L01',
        platform: 'youtube',
        status: 'posted',
        posted_url: 'https://www.youtube.com/watch?v=trh12sexl01'
      }),
      'YouTube upload callback matched Week 1 Long Video'
    );
    insertLog.run(
      '2026-12-01T14:32:00+05:30',
      'TRH-202612-GEN-R01',
      'general-ig-dept',
      'instagram',
      'matched_updated',
      null,
      JSON.stringify({
        content_id: 'TRH-202612-GEN-R01',
        platform: 'instagram',
        status: 'failed',
        notes: 'IG session cookie expired during scheduled slot'
      }),
      'Marked item as failed for agency retry'
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return true;
}
