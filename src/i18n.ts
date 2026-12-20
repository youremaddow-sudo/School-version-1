import type { Language, ScreenId } from './types';

export interface LanguageOption {
  code: Language;
  nativeName: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'so', nativeName: 'Soomaali', shortLabel: 'SO', dir: 'ltr' },
  { code: 'am', nativeName: 'አማርኛ', shortLabel: 'AM', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', shortLabel: 'AR', dir: 'rtl' },
];

export const isRtlLanguage = (lang: Language): boolean => lang === 'ar';

export interface TranslationDict {
  schoolName: string;
  schoolTagline: string;
  screens: Record<ScreenId, string>;
  adminOnly: string;
  readOnly: string;
  signOut: string;
  navLabel: string;
  roles: {
    admin: string;
    teacher: string;
    student: string;
  };
  login: {
    title: string;
    subtitle: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signIn: string;
    googleAdmin: string;
    invalidCreds: string;
    quickAccess: string;
    demoNote: string;
  };
  home: {
    goodMorning: string;
    welcomeBack: string;
    dateLabel: string;
    adminView: string;
    teacherView: string;
    takeAttendance: string;
    todaysClasses: string;
    totalClasses: string;
    totalStudents: string;
    todaysAttendance: string;
    absentToday: string;
    openStudents: string;
    openAttendance: string;
    publishedExams: string;
    quickOverview: string;
    studentsUnit: string;
    shiftMorning: string;
    shiftAfternoon: string;
    recentHighlights: string;
    viewAllClasses: string;
    viewAccounts: string;
  };
  classes: {
    subtitle: string;
    addClass: string;
    responsibleTeacher: string;
    studentsCount: string;
    viewStudents: string;
    section: string;
    panelTitle: string;
    level: string;
    grade: string;
    shift: string;
    teacher: string;
    saveClass: string;
    cancel: string;
    allLevels: string;
    kg: string;
    primary: string;
    secondary: string;
    morning: string;
    afternoon: string;
    engagementTitle: string;
    engagementSubtitle: string;
    tabComparison: string;
    tabTrend: string;
    tabHealth: string;
    avgAttendance: string;
    avgExams: string;
    topClass: string;
    needsFollowUp: string;
    ratingExcellent: string;
    ratingGood: string;
    engagementScore: string;
    targetLine: string;
    attendanceTrend: string;
  };
  students: {
    subtitle: string;
    classFilter: string;
    searchPlaceholder: string;
    registerStudent: string;
    pasteList: string;
    studentName: string;
    idCol: string;
    gender: string;
    birthDate: string;
    classSection: string;
    guardian: string;
    attendancePct: string;
    actions: string;
    viewResults: string;
    formTitle: string;
    fullName: string;
    female: string;
    male: string;
    guardianName: string;
    guardianPhone: string;
    saveStudent: string;
    pasteTitle: string;
    pasteHint: string;
    pastePlaceholder: string;
    addNames: string;
    detectedCount: string;
    emptyState: string;
  };
  attendance: {
    subtitle: string;
    classSelector: string;
    weekSelector: string;
    markAllPresent: string;
    allChangesSaved: string;
    saving: string;
    classAttendanceToday: string;
    absentStudents: string;
    studentName: string;
    rateCol: string;
    present: string;
    absent: string;
    late: string;
    excused: string;
    clickTip: string;
    days: {
      Mon: string;
      Tue: string;
      Wed: string;
      Thu: string;
      Fri: string;
    };
  };
  exams: {
    subtitle: string;
    newSheet: string;
    addColumn: string;
    draft: string;
    published: string;
    publishedNotice: string;
    draftNotice: string;
    studentName: string;
    total: string;
    average: string;
    newSheetTitle: string;
    sheetNameLabel: string;
    createSheet: string;
    newColumnTitle: string;
    subjectLabel: string;
    maxScoreLabel: string;
    createColumn: string;
    autosave: string;
    classLabel: string;
  };
  results: {
    subtitle: string;
    studentSelector: string;
    attendanceRate: string;
    weeklyChart: string;
    publishedMarks: string;
    noPublishedMarks: string;
    announcements: string;
    subject: string;
    score: string;
    max: string;
    total: string;
    average: string;
    guardianLabel: string;
    termLabel: string;
    presentDays: string;
  };
  accounts: {
    subtitle: string;
    teachersTab: string;
    studentsTab: string;
    createLogin: string;
    printCards: string;
    nameCol: string;
    classCol: string;
    usernameCol: string;
    passwordCol: string;
    statusCol: string;
    actionsCol: string;
    active: string;
    disabled: string;
    resetPassword: string;
    disable: string;
    enable: string;
    showPassword: string;
    hidePassword: string;
    createTitle: string;
    accountType: string;
    selectPerson: string;
    generatedHint: string;
    saveAccount: string;
    printTitle: string;
    printNow: string;
    close: string;
    pinLabel: string;
  };
  reminders: {
    subtitle: string;
    readOnlyBadge: string;
    readOnlyNotice: string;
    nextExamLabel: string;
    countdownTitle: string;
    days: string;
    hours: string;
    minutes: string;
    startsToday: string;
    completed: string;
    addReminder: string;
    editReminder: string;
    deleteReminder: string;
    confirmDelete: string;
    allClasses: string;
    allTypes: string;
    filterAll: string;
    filterUpcoming: string;
    filterPast: string;
    noReminders: string;
    titleLabel: string;
    titlePlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    typeLabel: string;
    targetClassLabel: string;
    dateLabel: string;
    startTimeLabel: string;
    endTimeLabel: string;
    roomLabel: string;
    roomPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    visibleLabel: string;
    publishedStatus: string;
    hiddenStatus: string;
    saveReminder: string;
    viewAll: string;
    types: {
      Quiz: string;
      Midterm: string;
      Final: string;
      Practical: string;
      Other: string;
    };
  };
  teachers: {
    subtitleAdmin: string;
    subtitleTeacher: string;
    timetableTab: string;
    attendanceTab: string;
    addTeacher: string;
    addTeacherTitle: string;
    teacherName: string;
    subjectLabel: string;
    phoneLabel: string;
    homeClassLabel: string;
    saveTeacher: string;
    selectTeacher: string;
    includeSaturday: string;
    readOnlyHint: string;
    periodCol: string;
    freeSlot: string;
    clickToAssign: string;
    assignTitle: string;
    classLabel: string;
    roomLabel: string;
    notesLabel: string;
    saveSlot: string;
    clearSlot: string;
    conflictWarning: string;
    breakMorning: string;
    breakLunch: string;
    breakTag: string;
    weeklyPeriods: string;
    assignedClasses: string;
    teacherAttendanceTitle: string;
    teacherAttendanceToday: string;
    absentTeachers: string;
    teacherNameCol: string;
    adminOnlyPrivate: string;
    periods: {
      p1: string;
      p2: string;
      p3: string;
      p4: string;
      p5: string;
      p6: string;
    };
    days: {
      Mon: string;
      Tue: string;
      Wed: string;
      Thu: string;
      Fri: string;
      Sat: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    schoolName: 'Fatuga School',
    schoolTagline: 'Attendance & Academic Ledger',
    screens: {
      login: '1. Login',
      home: '2. Home',
      classes: '3. Classes',
      students: '4. Students',
      attendance: '5. Attendance',
      exams: '6. Exams & Marks',
      reminders: '7. Exam Reminders',
      teachers: '8. Teachers & Schedule',
      results: '9. Student Results',
      accounts: '10. Accounts & Logins',
    },
    adminOnly: 'Admin',
    readOnly: 'Read-only',
    signOut: 'Sign out',
    navLabel: 'Screens',
    roles: { admin: 'Admin', teacher: 'Teacher', student: 'Student / Parent' },
    login: {
      title: 'Welcome to Fatuga School',
      subtitle: 'Login with the 6-digit username and password issued by the school.',
      usernameLabel: 'Username (6 digits)',
      usernamePlaceholder: 'e.g. 200101 or 300101',
      passwordLabel: 'Password (6 digits)',
      passwordPlaceholder: '••••••',
      signIn: 'Login',
      googleAdmin: 'Continue with Google (Admin)',
      invalidCreds: 'Invalid username or password. Please check Accounts & Logins.',
      quickAccess: 'Quick login',
      demoNote: 'Connected screens stay synced automatically across this session.',
    },
    home: {
      goodMorning: 'Good morning',
      welcomeBack: 'Academic term 2026–2027 · Calm, clear daily records.',
      dateLabel: 'Sunday, 20 December 2026',
      adminView: 'Admin View',
      teacherView: 'Teacher View',
      takeAttendance: 'Take Attendance',
      todaysClasses: "Today's Classes",
      totalClasses: 'Active Classes',
      totalStudents: 'Enrolled Students',
      todaysAttendance: "Today's Attendance",
      absentToday: 'Absent Today',
      openStudents: 'Students',
      openAttendance: 'Attendance',
      publishedExams: 'Published Sheets',
      quickOverview: 'School Overview',
      studentsUnit: 'students',
      shiftMorning: 'Morning shift',
      shiftAfternoon: 'Afternoon shift',
      recentHighlights: 'Latest Announcements',
      viewAllClasses: 'Manage classes',
      viewAccounts: 'Manage logins',
    },
    classes: {
      subtitle: 'Organize grades, sections, shifts, and responsible teachers.',
      addClass: '+ Add Class',
      responsibleTeacher: 'Responsible teacher',
      studentsCount: 'students',
      viewStudents: 'Open students',
      section: 'Section',
      panelTitle: 'Add Class',
      level: 'Level',
      grade: 'Grade',
      shift: 'Shift',
      teacher: 'Responsible teacher',
      saveClass: 'Save class',
      cancel: 'Cancel',
      allLevels: 'All levels',
      kg: 'KG',
      primary: 'Primary',
      secondary: 'Secondary',
      morning: 'Morning',
      afternoon: 'Afternoon',
      engagementTitle: 'Class Engagement & Evaluation',
      engagementSubtitle: 'Live attendance, exam performance, and overall health score across classes',
      tabComparison: 'Comparison',
      tabTrend: 'Weekly Trend',
      tabHealth: 'Health & Ranking',
      avgAttendance: 'Avg Attendance',
      avgExams: 'Avg Exams',
      topClass: 'Top Performing',
      needsFollowUp: 'Needs Follow-up',
      ratingExcellent: 'Excellent',
      ratingGood: 'Good',
      engagementScore: 'Score',
      targetLine: 'Target 85%',
      attendanceTrend: 'Attendance trend',
    },
    students: {
      subtitle: 'Class roster ledger feeding Attendance and Exams & Marks.',
      classFilter: 'Class',
      searchPlaceholder: 'Search student or guardian…',
      registerStudent: '+ Register Student',
      pasteList: 'Paste a list of names',
      studentName: 'Full name',
      idCol: 'ID',
      gender: 'Gender',
      birthDate: 'Birth date',
      classSection: 'Class & section',
      guardian: 'Guardian & phone',
      attendancePct: 'Attendance',
      actions: 'Results',
      viewResults: 'View report',
      formTitle: 'Register Student',
      fullName: 'Full name',
      female: 'Female',
      male: 'Male',
      guardianName: 'Guardian name',
      guardianPhone: 'Guardian phone',
      saveStudent: 'Register student',
      pasteTitle: 'Paste a list of names',
      pasteHint: 'Paste one student full name per line. All names will be added to the selected class.',
      pastePlaceholder: 'Amina Farah Yusuf\nDawit Lemma Bekele\nMariam Abdi Hassan',
      addNames: 'Add students',
      detectedCount: 'names detected',
      emptyState: 'No students found for this filter yet.',
    },
    attendance: {
      subtitle: 'One-click daily attendance spreadsheet synced to Student Results.',
      classSelector: 'Class',
      weekSelector: 'Week',
      markAllPresent: 'Mark all present',
      allChangesSaved: 'All changes saved',
      saving: 'Saving…',
      classAttendanceToday: "Today's class attendance",
      absentStudents: 'Absent students',
      studentName: 'Student name',
      rateCol: 'Rate',
      present: 'Present',
      absent: 'Absent',
      late: 'Late',
      excused: 'Excused',
      clickTip: 'Click any day cell to cycle Present → Absent → Late → Excused.',
      days: { Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri' },
    },
    exams: {
      subtitle: 'Editable marks spreadsheet. Switch a sheet to Published to reveal it in Student Results.',
      newSheet: '+ New Sheet',
      addColumn: '+ Add Column',
      draft: 'Draft',
      published: 'Published',
      publishedNotice: 'Visible in Student Results',
      draftNotice: 'Hidden until published',
      studentName: 'Student name',
      total: 'Total',
      average: 'Average',
      newSheetTitle: 'New Exam Sheet',
      sheetNameLabel: 'Sheet title',
      createSheet: 'Create sheet',
      newColumnTitle: 'Add Subject Column',
      subjectLabel: 'Subject name',
      maxScoreLabel: 'Maximum score',
      createColumn: 'Add column',
      autosave: 'All changes saved',
      classLabel: 'Class',
    },
    results: {
      subtitle: 'Student and parent read-only academic report.',
      studentSelector: 'Student record',
      attendanceRate: 'Overall attendance',
      weeklyChart: 'Weekly attendance overview',
      publishedMarks: 'Published marks',
      noPublishedMarks: 'No exam sheets have been published for this class yet.',
      announcements: 'School announcements',
      subject: 'Subject',
      score: 'Score',
      max: 'Out of',
      total: 'Total',
      average: 'Average',
      guardianLabel: 'Guardian',
      termLabel: 'Term 1 · 2026–2027',
      presentDays: 'days present',
    },
    accounts: {
      subtitle: 'Admin credentials registry for teachers and students.',
      teachersTab: 'Teachers',
      studentsTab: 'Students',
      createLogin: '+ Create Login',
      printCards: 'Print login cards',
      nameCol: 'Name',
      classCol: 'Class / Role',
      usernameCol: 'Username',
      passwordCol: 'Password',
      statusCol: 'Status',
      actionsCol: 'Actions',
      active: 'Active',
      disabled: 'Disabled',
      resetPassword: 'Reset PIN',
      disable: 'Disable',
      enable: 'Enable',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      createTitle: 'Create Login Account',
      accountType: 'Account type',
      selectPerson: 'Select person',
      generatedHint: 'A unique 6-digit username and PIN are generated automatically.',
      saveAccount: 'Create account',
      printTitle: 'Printable Login Cards',
      printNow: 'Print cards',
      close: 'Close',
      pinLabel: 'PIN',
    },
    reminders: {
      subtitle: 'Live countdown and schedule for upcoming school exams.',
      readOnlyBadge: 'View only',
      readOnlyNotice: 'Read-only exam timetable published by School Administration.',
      nextExamLabel: 'Next upcoming exam',
      countdownTitle: 'Starts in',
      days: 'days',
      hours: 'hrs',
      minutes: 'min',
      startsToday: 'Today',
      completed: 'Completed',
      addReminder: '+ Add Reminder',
      editReminder: 'Edit Reminder',
      deleteReminder: 'Delete',
      confirmDelete: 'Confirm delete?',
      allClasses: 'All Classes',
      allTypes: 'All Types',
      filterAll: 'All',
      filterUpcoming: 'Upcoming',
      filterPast: 'Past',
      noReminders: 'No exam reminders scheduled for this filter yet.',
      titleLabel: 'Exam title',
      titlePlaceholder: 'e.g. Term 1 Final Exams Begin',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'e.g. All Subjects or Math',
      typeLabel: 'Exam type',
      targetClassLabel: 'Target class',
      dateLabel: 'Exam date',
      startTimeLabel: 'Start time',
      endTimeLabel: 'End time (optional)',
      roomLabel: 'Room / Hall',
      roomPlaceholder: 'e.g. Main Hall · Room 101',
      notesLabel: 'Notes / instructions',
      notesPlaceholder: 'What students should bring or prepare…',
      visibleLabel: 'Publish to teachers & students',
      publishedStatus: 'Visible',
      hiddenStatus: 'Hidden draft',
      saveReminder: 'Save reminder',
      viewAll: 'Open reminders',
      types: {
        Quiz: 'Quiz',
        Midterm: 'Midterm',
        Final: 'Final Exam',
        Practical: 'Practical',
        Other: 'Exam',
      },
    },
    teachers: {
      subtitleAdmin: 'Weekly teacher class timetables (Periods 1–6 & breaks) and private teacher attendance.',
      subtitleTeacher: 'Your personal weekly teaching timetable (Periods 1–6 & breaks).',
      timetableTab: 'Weekly Timetable',
      attendanceTab: 'Teacher Attendance (Admin Only)',
      addTeacher: '+ Add Teacher',
      addTeacherTitle: 'Add New Teacher',
      teacherName: 'Full name',
      subjectLabel: 'Primary subject',
      phoneLabel: 'Phone number',
      homeClassLabel: 'Homeroom class',
      saveTeacher: 'Save teacher',
      selectTeacher: 'Teacher',
      includeSaturday: 'Include Saturday',
      readOnlyHint: 'Managed by Administration — click any period card to open Attendance or Exams.',
      periodCol: 'Period & Time',
      freeSlot: 'Free period',
      clickToAssign: 'Click to assign',
      assignTitle: 'Assign Period',
      classLabel: 'Class',
      roomLabel: 'Room / Lab',
      notesLabel: 'Notes (optional)',
      saveSlot: 'Save period',
      clearSlot: 'Clear slot',
      conflictWarning: 'Class conflict: already scheduled with',
      breakMorning: 'Morning Break',
      breakLunch: 'Midday Break & Prayer',
      breakTag: 'Break',
      weeklyPeriods: 'periods / week',
      assignedClasses: 'homeroom',
      teacherAttendanceTitle: 'Teachers Attendance Register',
      teacherAttendanceToday: "Today's teacher attendance",
      absentTeachers: 'Absent teachers',
      teacherNameCol: 'Teacher',
      adminOnlyPrivate: 'Private Admin ledger — hidden from teachers and students.',
      periods: {
        p1: 'Period 1',
        p2: 'Period 2',
        p3: 'Period 3',
        p4: 'Period 4',
        p5: 'Period 5',
        p6: 'Period 6',
      },
      days: {
        Mon: 'Monday',
        Tue: 'Tuesday',
        Wed: 'Wednesday',
        Thu: 'Thursday',
        Fri: 'Friday',
        Sat: 'Saturday',
      },
    },
  },
  so: {
    schoolName: 'Dugsiga Fatuga',
    schoolTagline: 'Diiwaanka Imaatinka & Dhibcaha Imtixaanka',
    screens: {
      login: '1. Galitaan',
      home: '2. Hoyga',
      classes: '3. Fasallada',
      students: '4. Ardayda',
      attendance: '5. Imaatinka',
      exams: '6. Imtixaannada & Dhibcaha',
      reminders: '7. Xasuusiyaha Imtixaanka',
      teachers: '8. Macallimiinta & Jadwalka',
      results: '9. Natiijada Ardayga',
      accounts: '10. Akoonnada & Gelitaanka',
    },
    adminOnly: 'Maamule',
    readOnly: 'Akhri keliya',
    signOut: 'Ka bax',
    navLabel: 'Shaashadaha',
    roles: { admin: 'Maamule', teacher: 'Macallin', student: 'Arday / Waalid' },
    login: {
      title: 'Ku soo dhawoow Dugsiga Fatuga',
      subtitle: 'Ku gal magacaaga 6-da god ah iyo furaha sirta ah.',
      usernameLabel: 'Magaca isticmaalaha (6 god)',
      usernamePlaceholder: 'tusaale 100001',
      passwordLabel: 'Furaha sirta (6 god)',
      passwordPlaceholder: '••••••',
      signIn: 'Gal',
      googleAdmin: 'Ku sii wad Google (Maamule)',
      invalidCreds: 'Geli magac iyo fure 6-god ah oo sax ah.',
      quickAccess: 'Galitaan degdeg ah',
      demoNote: 'Dhammaan shaashadaha way isku xiran yihiin si toos ah.',
    },
    home: {
      goodMorning: 'Subax wanaagsan',
      welcomeBack: 'Sanad dugsiyeedka 2026–2027 · Diiwaan nadiif ah oo deggan.',
      dateLabel: 'Axad, 20 Disembar 2026',
      adminView: 'Muuqaalka Maamulaha',
      teacherView: 'Muuqaalka Macallinka',
      takeAttendance: 'Qaad Imaatinka',
      todaysClasses: 'Fasallada Maanta',
      totalClasses: 'Fasallada Firfircoon',
      totalStudents: 'Ardayda Diiwaangashan',
      todaysAttendance: 'Imaatinka Maanta',
      absentToday: 'Maqan Maanta',
      openStudents: 'Ardayda',
      openAttendance: 'Imaatinka',
      publishedExams: 'Imtixaannada La Daabacay',
      quickOverview: 'Guudmar Dugsiga',
      studentsUnit: 'arday',
      shiftMorning: 'Subaxnimo',
      shiftAfternoon: 'Galabnimo',
      recentHighlights: 'Ogeysiisyadii Ugu Dambeeyay',
      viewAllClasses: 'Maaree fasallada',
      viewAccounts: 'Maaree akoonnada',
    },
    classes: {
      subtitle: 'Habee fasallada, qaybaha, xilliyada, iyo macallimiinta.',
      addClass: '+ Ku dar Fasal',
      responsibleTeacher: 'Macallinka masuulka ah',
      studentsCount: 'arday',
      viewStudents: 'Fur ardayda',
      section: 'Qaybta',
      panelTitle: 'Ku dar Fasal',
      level: 'Heerka',
      grade: 'Fasalka',
      shift: 'Xilliga',
      teacher: 'Macallinka masuulka ah',
      saveClass: 'Kaydi fasalka',
      cancel: 'Jooji',
      allLevels: 'Dhammaan',
      kg: 'KG',
      primary: 'Dugsiga Hoose',
      secondary: 'Dugsiga Sare',
      morning: 'Subax',
      afternoon: 'Galab',
      engagementTitle: 'Ka-qaybgalka & Qiimeynta Fasallada',
      engagementSubtitle: 'Xaadiriska, natiijooyinka imtixaanka iyo heerka guud ee fasallada',
      tabComparison: 'Isbarbardhig',
      tabTrend: 'Isbeddelka Toddobaadlaha',
      tabHealth: 'Heerka & Kala-sarraynta',
      avgAttendance: 'Celceliska Xaadiriska',
      avgExams: 'Celceliska Imtixaanka',
      topClass: 'Fasalka Ugu Fiican',
      needsFollowUp: 'U baahan la-socod',
      ratingExcellent: 'Aad u wanaagsan',
      ratingGood: 'Wanaagsan',
      engagementScore: 'Dhibco',
      targetLine: 'Yoolka 85%',
      attendanceTrend: 'Isbeddelka xaadiriska',
    },
    students: {
      subtitle: 'Liiska ardayda fasalka oo ku xiran Imaatinka iyo Imtixaannada.',
      classFilter: 'Fasalka',
      searchPlaceholder: 'Raadi arday ama waalid…',
      registerStudent: '+ Diiwaangeli Arday',
      pasteList: 'Ku dheji liis magacyo ah',
      studentName: 'Magaca buuxa',
      idCol: 'Aqoonsi',
      gender: 'Jinsiga',
      birthDate: 'Taariikhda dhalashada',
      classSection: 'Fasalka & qaybta',
      guardian: 'Waalidka & taleefanka',
      attendancePct: 'Imaatinka',
      actions: 'Natiijada',
      viewResults: 'Eeg warbixinta',
      formTitle: 'Diiwaangeli Arday',
      fullName: 'Magaca buuxa',
      female: 'Dheddig',
      male: 'Lab',
      guardianName: 'Magaca waalidka',
      guardianPhone: 'Taleefanka waalidka',
      saveStudent: 'Diiwaangeli ardayga',
      pasteTitle: 'Ku dheji liis magacyo ah',
      pasteHint: 'Hal magac safkiiba. Dhammaan waxaa lagu dari doonaa fasalka la doortay.',
      pastePlaceholder: 'Amina Farah Yusuf\nDawit Lemma Bekele\nMariam Abdi Hassan',
      addNames: 'Ku dar ardayda',
      detectedCount: 'magac la helay',
      emptyState: 'Arday lama helin.',
    },
    attendance: {
      subtitle: 'Xaashida imaatinka maalinlaha ah ee si toos ah ugu xiran Natiijada Ardayga.',
      classSelector: 'Fasalka',
      weekSelector: 'Toddobaadka',
      markAllPresent: 'Dhammaan jooga ka dhig',
      allChangesSaved: 'Isbeddellada waa la kaydiyay',
      saving: 'Waa la kaydinayaa…',
      classAttendanceToday: 'Imaatinka maanta ee fasalka',
      absentStudents: 'Ardayda maqan',
      studentName: 'Magaca ardayga',
      rateCol: 'Heerka',
      present: 'Jooga',
      absent: 'Maqan',
      late: 'Daahay',
      excused: 'Cudurdaar',
      clickTip: 'Guji unug kasta si aad u beddesho Jooga → Maqan → Daahay → Cudurdaar.',
      days: { Mon: 'Isn', Tue: 'Tal', Wed: 'Arb', Thu: 'Kha', Fri: 'Jim' },
    },
    exams: {
      subtitle: 'Xaashida dhibcaha. U beddel La Daabacay si ay ugu muuqdaan Natiijada Ardayga.',
      newSheet: '+ Xaashi Cusub',
      addColumn: '+ Ku dar Maaddo',
      draft: 'Qabyo',
      published: 'La daabacay',
      publishedNotice: 'Wuu ka muuqdaa Natiijada Ardayga',
      draftNotice: 'Qarsoon ilaa la daabaco',
      studentName: 'Magaca ardayga',
      total: 'Wadarta',
      average: 'Celceliska',
      newSheetTitle: 'Xaashi Imtixaan Cusub',
      sheetNameLabel: 'Magaca xaashida',
      createSheet: 'Samee xaashi',
      newColumnTitle: 'Ku dar Maaddo',
      subjectLabel: 'Magaca maaddada',
      maxScoreLabel: 'Dhibcaha ugu badan',
      createColumn: 'Ku dar',
      autosave: 'Isbeddellada waa la kaydiyay',
      classLabel: 'Fasalka',
    },
    results: {
      subtitle: 'Warbixinta akhriska keliya ee ardayga iyo waalidka.',
      studentSelector: 'Diiwaanka ardayga',
      attendanceRate: 'Imaatinka guud',
      weeklyChart: 'Shaxanka imaatinka toddobaadlaha ah',
      publishedMarks: 'Dhibcaha la daabacay',
      noPublishedMarks: 'Weli lama daabicin imtixaannada fasalkan.',
      announcements: 'Ogeysiisyada dugsiga',
      subject: 'Maaddada',
      score: 'Dhibcaha',
      max: 'Ugu badan',
      total: 'Wadarta',
      average: 'Celceliska',
      guardianLabel: 'Waalidka',
      termLabel: 'Teeramka 1 · 2026–2027',
      presentDays: 'maalmood oo jooga',
    },
    accounts: {
      subtitle: 'Diiwaanka gelitaanka ee macallimiinta iyo ardayda.',
      teachersTab: 'Macallimiinta',
      studentsTab: 'Ardayda',
      createLogin: '+ Samee Galitaan',
      printCards: 'Daabac kaararka',
      nameCol: 'Magaca',
      classCol: 'Fasalka / Doorka',
      usernameCol: 'Magaca isticmaalaha',
      passwordCol: 'Furaha',
      statusCol: 'Xaaladda',
      actionsCol: 'Tallaabooyin',
      active: 'Firfircoon',
      disabled: 'Xiran',
      resetPassword: 'Cusbooneysii PIN',
      disable: 'Xir',
      enable: 'Fur',
      showPassword: 'Muuji furaha',
      hidePassword: 'Qari furaha',
      createTitle: 'Samee Akoon Cusub',
      accountType: 'Nooca akoonka',
      selectPerson: 'Dooro qofka',
      generatedHint: 'Magac iyo PIN 6-god ah ayaa si toos ah loo sameynayaa.',
      saveAccount: 'Samee akoonka',
      printTitle: 'Kaararka Gelitaanka ee La Daabici Karo',
      printNow: 'Daabac kaararka',
      close: 'Xir',
      pinLabel: 'PIN',
    },
    reminders: {
      subtitle: 'Waqtiga ka hadhay iyo jadwalka imtixaannada soo socda.',
      readOnlyBadge: 'Akhri keliya',
      readOnlyNotice: 'Jadwalka imtixaanka ee maamulka dugsiga (laguma beddeli karo).',
      nextExamLabel: 'Imtixaanka xiga',
      countdownTitle: 'Wuxuu bilaabanayaa',
      days: 'maalin',
      hours: 'saac',
      minutes: 'daq',
      startsToday: 'Maanta',
      completed: 'Dhamaaday',
      addReminder: '+ Ku dar Xasuusiye',
      editReminder: 'Wax ka beddel',
      deleteReminder: 'Tirtir',
      confirmDelete: 'Ma hubtaa?',
      allClasses: 'Dhammaan Fasallada',
      allTypes: 'Dhammaan Noocyada',
      filterAll: 'Dhammaan',
      filterUpcoming: 'Soo socda',
      filterPast: 'La soo dhaafay',
      noReminders: 'Weli ma jiraan xasuusiyeyaal imtixaan.',
      titleLabel: 'Cinwaanka imtixaanka',
      titlePlaceholder: 'tusaale: Bilaabashada Imtixaanka',
      subjectLabel: 'Maaddada',
      subjectPlaceholder: 'tusaale: Xisaab ama Dhammaan',
      typeLabel: 'Nooca imtixaanka',
      targetClassLabel: 'Fasalka la beegsanayo',
      dateLabel: 'Taariikhda',
      startTimeLabel: 'Saacadda bilaabashada',
      endTimeLabel: 'Saacadda dhamaadka',
      roomLabel: 'Hoolka / Qolka',
      roomPlaceholder: 'tusaale: Hoolka Weyn',
      notesLabel: 'Qoraallo / Tilmaamo',
      notesPlaceholder: 'Waxyaabaha ardaydu u baahan yihiin…',
      visibleLabel: 'U muuji macallimiinta & ardayda',
      publishedStatus: 'Muuqda',
      hiddenStatus: 'Qarsoon',
      saveReminder: 'Kaydi xasuusiyaha',
      viewAll: 'Fur xasuusiyeyaasha',
      types: {
        Quiz: 'Quiz',
        Midterm: 'Dhexe',
        Final: 'Kama dambeys',
        Practical: 'Shaybaar',
        Other: 'Imtixaan',
      },
    },
    teachers: {
      subtitleAdmin: 'Jadwalka macallimiinta (Xiisadda 1–6 & nasashooyinka) iyo imaatinka macallimiinta.',
      subtitleTeacher: 'Jadwalkaaga toddobaadlaha ah (Xiisadda 1–6 & nasashooyinka).',
      timetableTab: 'Jadwalka Toddobaadlaha',
      attendanceTab: 'Imaatinka Macallimiinta (Maamule)',
      addTeacher: '+ Ku dar Macallin',
      addTeacherTitle: 'Ku dar Macallin Cusub',
      teacherName: 'Magaca buuxa',
      subjectLabel: 'Maaddada',
      phoneLabel: 'Taleefanka',
      homeClassLabel: 'Fasalka masuulka',
      saveTeacher: 'Kaydi macallinka',
      selectTeacher: 'Macallinka',
      includeSaturday: 'Ku dar Sabtida',
      readOnlyHint: 'Waxaa maamula Maamulaha — guji xiisad kasta si aad u furto fasalka.',
      periodCol: 'Xiisadda & Waqtiga',
      freeSlot: 'Bannaan',
      clickToAssign: 'Guji si aad u qorto',
      assignTitle: 'Qor Xiisad',
      classLabel: 'Fasalka',
      roomLabel: 'Qolka / Shaybaarka',
      notesLabel: 'Qoraal (ikhtiyaari)',
      saveSlot: 'Kaydi xiisadda',
      clearSlot: 'Nadiifi',
      conflictWarning: 'Isku dhac fasal: mar hore ayaa loo qoray',
      breakMorning: 'Nasashada Subaxda',
      breakLunch: 'Nasashada Duhurka & Salaadda',
      breakTag: 'Nasasho',
      weeklyPeriods: 'xiisad / toddobaad',
      assignedClasses: 'fasal',
      teacherAttendanceTitle: 'Diiwaanka Imaatinka Macallimiinta',
      teacherAttendanceToday: 'Imaatinka macallimiinta maanta',
      absentTeachers: 'Macallimiinta maqan',
      teacherNameCol: 'Macallinka',
      adminOnlyPrivate: 'Diiwaan u gaar ah Maamulaha — kama muuqdo meel kale.',
      periods: {
        p1: 'Xiisadda 1',
        p2: 'Xiisadda 2',
        p3: 'Xiisadda 3',
        p4: 'Xiisadda 4',
        p5: 'Xiisadda 5',
        p6: 'Xiisadda 6',
      },
      days: {
        Mon: 'Isniin',
        Tue: 'Talaado',
        Wed: 'Arbaco',
        Thu: 'Khamiis',
        Fri: 'Jimco',
        Sat: 'Sabti',
      },
    },
  },
  am: {
    schoolName: 'ፋቱጋ ትምህርት ቤት',
    schoolTagline: 'የመገኘትና የፈተና ውጤቶች መዝገብ',
    screens: {
      login: '1. መግቢያ',
      home: '2. መነሻ',
      classes: '3. ክፍሎች',
      students: '4. ተማሪዎች',
      attendance: '5. መገኘት',
      exams: '6. ፈተናዎች እና ነጥቦች',
      reminders: '7. የፈተና ማስታወሻ',
      teachers: '8. መምህራን እና መርሃ ግብር',
      results: '9. የተማሪ ውጤቶች',
      accounts: '10. መለያዎች እና መግቢያዎች',
    },
    adminOnly: 'አስተዳዳሪ',
    readOnly: 'ማንበብ ብቻ',
    signOut: 'ውጣ',
    navLabel: 'ገጾች',
    roles: { admin: 'አስተዳዳሪ', teacher: 'መምህር', student: 'ተማሪ / ወላጅ' },
    login: {
      title: 'እንኳን ወደ ፋቱጋ ትምህርት ቤት በደህና መጡ',
      subtitle: 'ባለ 6 አሃዝ የተጠቃሚ ስም እና የይለፍ ቃልዎን ያስገቡ።',
      usernameLabel: 'ባለ 6 አሃዝ የተጠቃሚ ስም',
      usernamePlaceholder: 'ምሳሌ 100001',
      passwordLabel: 'ባለ 6 አሃዝ የይለፍ ቃል',
      passwordPlaceholder: '••••••',
      signIn: 'ግባ',
      googleAdmin: 'በGoogle ቀጥል (አስተዳዳሪ)',
      invalidCreds: 'ትክክለኛ ባለ 6 አሃዝ የተጠቃሚ ስም እና የይለፍ ቃል ያስገቡ።',
      quickAccess: 'ፈጣን መግቢያ',
      demoNote: 'ሁሉም ገጾች በቀጥታ የተገናኙ ናቸው።',
    },
    home: {
      goodMorning: 'እንደምን አደሩ',
      welcomeBack: 'የትምህርት ዘመን 2026–2027 · ግልጽና ጸጥ ያለ መዝገብ።',
      dateLabel: 'እሁድ፣ ታህሳስ 20 ቀን 2026',
      adminView: 'የአስተዳዳሪ እይታ',
      teacherView: 'የመምህር እይታ',
      takeAttendance: 'መገኘት ይያዙ',
      todaysClasses: 'የዛሬ ክፍሎች',
      totalClasses: 'ንቁ ክፍሎች',
      totalStudents: 'የተመዘገቡ ተማሪዎች',
      todaysAttendance: 'የዛሬ መገኘት',
      absentToday: 'ዛሬ የቀሩ',
      openStudents: 'ተማሪዎች',
      openAttendance: 'መገኘት',
      publishedExams: 'የታተሙ ፈተናዎች',
      quickOverview: 'የትምህርት ቤት አጠቃላይ እይታ',
      studentsUnit: 'ተማሪዎች',
      shiftMorning: 'የጠዋት ፈረቃ',
      shiftAfternoon: 'የከሰዓት ፈረቃ',
      recentHighlights: 'የቅርብ ጊዜ ማስታወቂያዎች',
      viewAllClasses: 'ክፍሎችን ያስተዳድሩ',
      viewAccounts: 'መለያዎችን ያስተዳድሩ',
    },
    classes: {
      subtitle: 'ክፍሎችን፣ ምድቦችን፣ ፈረቃዎችን እና ኃላፊ መምህራንን ያደራጁ።',
      addClass: '+ ክፍል ጨምር',
      responsibleTeacher: 'ኃላፊ መምህር',
      studentsCount: 'ተማሪዎች',
      viewStudents: 'ተማሪዎችን ክፈት',
      section: 'ምድብ',
      panelTitle: 'ክፍል ጨምር',
      level: 'ደረጃ',
      grade: 'ክፍል',
      shift: 'ፈረቃ',
      teacher: 'ኃላፊ መምህር',
      saveClass: 'ክፍሉን አስቀምጥ',
      cancel: 'ሰርዝ',
      allLevels: 'ሁሉም',
      kg: 'KG',
      primary: 'አንደኛ ደረጃ',
      secondary: 'ሁለተኛ ደረጃ',
      morning: 'ጠዋት',
      afternoon: 'ከሰዓት',
      engagementTitle: 'የክፍሎች ተሳትፎ እና ግምገማ',
      engagementSubtitle: 'የተገኝነት፣ የፈተና ውጤት እና አጠቃላይ የክፍሎች ሁኔታ',
      tabComparison: 'ንጽጽር',
      tabTrend: 'ሳምንታዊ አዝማሚያ',
      tabHealth: 'ጤና እና ደረጃ',
      avgAttendance: 'አማካይ ተገኝነት',
      avgExams: 'አማካይ ፈተና',
      topClass: 'ምርጥ ክፍል',
      needsFollowUp: 'ክትትል የሚያስፈልገው',
      ratingExcellent: 'እጅግ በጣም ጥሩ',
      ratingGood: 'ጥሩ',
      engagementScore: 'ነጥብ',
      targetLine: 'ግብ 85%',
      attendanceTrend: 'የተገኝነት አዝማሚያ',
    },
    students: {
      subtitle: 'መገኘትና ፈተናዎችን የሚመግብ የተማሪዎች ዝርዝር።',
      classFilter: 'ክፍል',
      searchPlaceholder: 'ተማሪ ወይም ወላጅ ይፈልጉ…',
      registerStudent: '+ ተማሪ መዝግብ',
      pasteList: 'የስሞች ዝርዝር ይለጥፉ',
      studentName: 'ሙሉ ስም',
      idCol: 'መታወቂያ',
      gender: 'ጾታ',
      birthDate: 'የትውልድ ቀን',
      classSection: 'ክፍል እና ምድብ',
      guardian: 'ወላጅ እና ስልክ',
      attendancePct: 'መገኘት',
      actions: 'ውጤት',
      viewResults: 'ሪፖርት ይመልከቱ',
      formTitle: 'ተማሪ መዝግብ',
      fullName: 'ሙሉ ስም',
      female: 'ሴት',
      male: 'ወንድ',
      guardianName: 'የወላጅ ስም',
      guardianPhone: 'የወላጅ ስልክ',
      saveStudent: 'ተማሪውን መዝግብ',
      pasteTitle: 'የስሞች ዝርዝር ይለጥፉ',
      pasteHint: 'በአንድ መስመር አንድ ሙሉ ስም። ሁሉም ወደ ተመረጠው ክፍል ይታከላሉ።',
      pastePlaceholder: 'Amina Farah Yusuf\nDawit Lemma Bekele\nMariam Abdi Hassan',
      addNames: 'ተማሪዎችን ጨምር',
      detectedCount: 'ስሞች ተገኝተዋል',
      emptyState: 'ምንም ተማሪ አልተገኘም።',
    },
    attendance: {
      subtitle: 'በቀጥታ ከተማሪ ውጤቶች ጋር የተገናኘ የመገኘት ሰንጠረዥ።',
      classSelector: 'ክፍል',
      weekSelector: 'ሳምንት',
      markAllPresent: 'ሁሉንም ተገኝቷል ምልክት አድርግ',
      allChangesSaved: 'ሁሉም ለውጦች ተቀምጠዋል',
      saving: 'በማስቀመጥ ላይ…',
      classAttendanceToday: 'የዛሬ የክፍል መገኘት',
      absentStudents: 'የቀሩ ተማሪዎች',
      studentName: 'የተማሪ ስም',
      rateCol: 'መጠን',
      present: 'ተገኝቷል',
      absent: 'ቀርቷል',
      late: 'ዘግይቷል',
      excused: 'ፈቃድ',
      clickTip: 'ማንኛውንም ቀን ጠቅ ያድርጉ: ተገኝቷል → ቀርቷል → ዘግይቷል → ፈቃድ።',
      days: { Mon: 'ሰኞ', Tue: 'ማክ', Wed: 'ረቡ', Thu: 'ሐሙ', Fri: 'አርብ' },
    },
    exams: {
      subtitle: 'የነጥቦች ሰንጠረዥ። በተማሪ ውጤቶች እንዲታይ ወደ ታተመ ይቀይሩ።',
      newSheet: '+ አዲስ ሉህ',
      addColumn: '+ ትምህርት ጨምር',
      draft: 'ረቂቅ',
      published: 'ታትሟል',
      publishedNotice: 'በተማሪ ውጤቶች ውስጥ ይታያል',
      draftNotice: 'እስኪታተም ድረስ የተደበቀ',
      studentName: 'የተማሪ ስም',
      total: 'ድምር',
      average: 'አማካይ',
      newSheetTitle: 'አዲስ የፈተና ሉህ',
      sheetNameLabel: 'የሉህ ስም',
      createSheet: 'ሉህ ፍጠር',
      newColumnTitle: 'አዲስ የትምህርት ዓምድ',
      subjectLabel: 'የትምህርት ስም',
      maxScoreLabel: 'ከፍተኛ ነጥብ',
      createColumn: 'ጨምር',
      autosave: 'ሁሉም ለውጦች ተቀምጠዋል',
      classLabel: 'ክፍል',
    },
    results: {
      subtitle: 'ለተማሪ እና ለወላጅ ማንበብ ብቻ የትምህርት ሪፖርት።',
      studentSelector: 'የተማሪ መዝገብ',
      attendanceRate: 'አጠቃላይ መገኘት',
      weeklyChart: 'ሳምንታዊ የመገኘት ግራፍ',
      publishedMarks: 'የታተሙ ነጥቦች',
      noPublishedMarks: 'ለዚህ ክፍል ገና የታተመ ፈተና የለም።',
      announcements: 'የትምህርት ቤት ማስታወቂያዎች',
      subject: 'ትምህርት',
      score: 'ነጥብ',
      max: 'ከ',
      total: 'ድምር',
      average: 'አማካይ',
      guardianLabel: 'ወላጅ',
      termLabel: 'መንፈቅ 1 · 2026–2027',
      presentDays: 'የተገኙ ቀናት',
    },
    accounts: {
      subtitle: 'የመምህራንና የተማሪዎች የመግቢያ መለያዎች መዝገብ።',
      teachersTab: 'መምህራን',
      studentsTab: 'ተማሪዎች',
      createLogin: '+ መለያ ፍጠር',
      printCards: 'ካርዶችን አትም',
      nameCol: 'ስም',
      classCol: 'ክፍል / ሚና',
      usernameCol: 'የተጠቃሚ ስም',
      passwordCol: 'የይለፍ ቃል',
      statusCol: 'ሁኔታ',
      actionsCol: 'እርምጃዎች',
      active: 'ንቁ',
      disabled: 'ታግዷል',
      resetPassword: 'PIN ዳግም አስጀምር',
      disable: 'አግድ',
      enable: 'ፍቀድ',
      showPassword: 'የይለፍ ቃል አሳይ',
      hidePassword: 'የይለፍ ቃል ደብቅ',
      createTitle: 'አዲስ መግቢያ መለያ ፍጠር',
      accountType: 'የመለያ ዓይነት',
      selectPerson: 'ሰው ይምረጡ',
      generatedHint: 'ባለ 6 አሃዝ የተጠቃሚ ስም እና PIN በራስ-ሰር ይፈጠራሉ።',
      saveAccount: 'መለያ ፍጠር',
      printTitle: 'ሊታተሙ የሚችሉ የመግቢያ ካርዶች',
      printNow: 'ካርዶችን አትም',
      close: 'ዝጋ',
      pinLabel: 'PIN',
    },
    reminders: {
      subtitle: 'ለሚመጡት የትምህርት ቤት ፈተናዎች ቀጥታ የጊዜ መቁጠሪያ።',
      readOnlyBadge: 'ማንበብ ብቻ',
      readOnlyNotice: 'በትምህርት ቤቱ አስተዳደር የታተመ የፈተና ፕሮግራም (ለማየት ብቻ)።',
      nextExamLabel: 'ቀጣዩ ፈተና',
      countdownTitle: 'የቀረው ጊዜ',
      days: 'ቀናት',
      hours: 'ሰዓት',
      minutes: 'ደቂቃ',
      startsToday: 'ዛሬ',
      completed: 'ተጠናቋል',
      addReminder: '+ ማስታወሻ ጨምር',
      editReminder: 'ማስታወሻ አርም',
      deleteReminder: 'ሰርዝ',
      confirmDelete: 'እርግጠኛ ነዎት?',
      allClasses: 'ሁሉም ክፍሎች',
      allTypes: 'ሁሉም ዓይነቶች',
      filterAll: 'ሁሉም',
      filterUpcoming: 'የሚመጡ',
      filterPast: 'ያለፉ',
      noReminders: 'ምንም የፈተና ማስታወሻ አልተገኘም።',
      titleLabel: 'የፈተና ርዕስ',
      titlePlaceholder: 'ምሳሌ፡ የመጨረሻ ፈተና መጀመሪያ',
      subjectLabel: 'ትምህርት',
      subjectPlaceholder: 'ምሳሌ፡ ሂሳብ ወይም ሁሉም',
      typeLabel: 'የፈተና ዓይነት',
      targetClassLabel: 'ክፍል',
      dateLabel: 'ቀን',
      startTimeLabel: 'የመጀመሪያ ሰዓት',
      endTimeLabel: 'የማብቂያ ሰዓት',
      roomLabel: 'ክፍል / አዳራሽ',
      roomPlaceholder: 'ምሳሌ፡ ዋና አዳራሽ',
      notesLabel: 'ማስታወሻዎች / መመሪያዎች',
      notesPlaceholder: 'ተማሪዎች መያዝ ያለባቸው ነገሮች…',
      visibleLabel: 'ለመምህራንና ለተማሪዎች አሳይ',
      publishedStatus: 'የሚታይ',
      hiddenStatus: 'ረቂቅ',
      saveReminder: 'ማስታወሻ አስቀምጥ',
      viewAll: 'ማስታወሻዎችን ክፈት',
      types: {
        Quiz: 'Quiz',
        Midterm: 'አጋማሽ',
        Final: 'መጨረሻ',
        Practical: 'ተግባራዊ',
        Other: 'ፈተና',
      },
    },
    teachers: {
      subtitleAdmin: 'የመምህራን ሳምንታዊ መርሃ ግብር (ክፍለ ጊዜ 1–6 እና እረፍት) እና የመምህራን መገኘት።',
      subtitleTeacher: 'የእርስዎ ሳምንታዊ የማስተማር መርሃ ግብር (ክፍለ ጊዜ 1–6 እና እረፍት)።',
      timetableTab: 'ሳምንታዊ መርሃ ግብር',
      attendanceTab: 'የመምህራን መገኘት (አስተዳዳሪ)',
      addTeacher: '+ መምህር ጨምር',
      addTeacherTitle: 'አዲስ መምህር ጨምር',
      teacherName: 'ሙሉ ስም',
      subjectLabel: 'ትምህርት',
      phoneLabel: 'ስልክ',
      homeClassLabel: 'ዋና ክፍል',
      saveTeacher: 'መምህር አስቀምጥ',
      selectTeacher: 'መምህር',
      includeSaturday: 'ቅዳሜን ጨምር',
      readOnlyHint: 'በአስተዳደር የሚተዳደር — ክፍሉን ለመክፈት ማንኛውንም ክፍለ ጊዜ ይጫኑ።',
      periodCol: 'ክፍለ ጊዜ እና ሰዓት',
      freeSlot: 'ነፃ ሰዓት',
      clickToAssign: 'ለመመደብ ይጫኑ',
      assignTitle: 'ክፍለ ጊዜ መድብ',
      classLabel: 'ክፍል',
      roomLabel: 'ክፍል / ላብ',
      notesLabel: 'ማስታወሻ',
      saveSlot: 'አስቀምጥ',
      clearSlot: 'አጽዳ',
      conflictWarning: 'የክፍል ግጭት፡ አስቀድሞ ተመድቧል ለ',
      breakMorning: 'የጠዋት እረፍት',
      breakLunch: 'የምሳ እና የጸሎት እረፍት',
      breakTag: 'እረፍት',
      weeklyPeriods: 'ክፍለ ጊዜ / ሳምንት',
      assignedClasses: 'ዋና ክፍል',
      teacherAttendanceTitle: 'የመምህራን መገኘት መዝገብ',
      teacherAttendanceToday: 'የዛሬ የመምህራን መገኘት',
      absentTeachers: 'የቀሩ መምህራን',
      teacherNameCol: 'መምህር',
      adminOnlyPrivate: 'የግል የአስተዳዳሪ መዝገብ — ለመምህራንና ለተማሪዎች የተደበቀ።',
      periods: {
        p1: 'ክፍለ ጊዜ 1',
        p2: 'ክፍለ ጊዜ 2',
        p3: 'ክፍለ ጊዜ 3',
        p4: 'ክፍለ ጊዜ 4',
        p5: 'ክፍለ ጊዜ 5',
        p6: 'ክፍለ ጊዜ 6',
      },
      days: {
        Mon: 'ሰኞ',
        Tue: 'ማክሰኞ',
        Wed: 'ረቡዕ',
        Thu: 'ሐሙስ',
        Fri: 'አርብ',
        Sat: 'ቅዳሜ',
      },
    },
  },
  ar: {
    schoolName: 'مدرسة فاتوغا',
    schoolTagline: 'سجل الحضور والدرجات الأكاديمية',
    screens: {
      login: '١. تسجيل الدخول',
      home: '٢. الرئيسية',
      classes: '٣. الفصول',
      students: '٤. الطلاب',
      attendance: '٥. الحضور',
      exams: '٦. الاختبارات والدرجات',
      reminders: '٧. ذكّرني بالامتحانات',
      teachers: '٨. جدول وحضور المعلمين',
      results: '٩. نتائج الطالب',
      accounts: '١٠. الحسابات والدخول',
    },
    adminOnly: 'إدارة',
    readOnly: 'للقراءة فقط',
    signOut: 'تسجيل الخروج',
    navLabel: 'الشاشات',
    roles: { admin: 'مدير النظام', teacher: 'معلم', student: 'طالب / ولي أمر' },
    login: {
      title: 'مرحباً بكم في مدرسة فاتوغا',
      subtitle: 'سجّل الدخول باسم المستخدم المكوّن من ٦ أرقام ورمز المرور.',
      usernameLabel: 'اسم المستخدم (٦ أرقام)',
      usernamePlaceholder: 'مثال 100001',
      passwordLabel: 'كلمة المرور (٦ أرقام)',
      passwordPlaceholder: '••••••',
      signIn: 'تسجيل الدخول',
      googleAdmin: 'المتابعة باستخدام Google (الإدارة)',
      invalidCreds: 'يرجى إدخال اسم مستخدم وكلمة مرور مكونة من ٦ أرقام.',
      quickAccess: 'دخول سريع للمعاينة',
      demoNote: 'جميع الشاشات الثماني متصلة ومتزامنة تلقائياً.',
    },
    home: {
      goodMorning: 'صباح الخير',
      welcomeBack: 'العام الدراسي ٢٠٢٦–٢٠٢٧ · سجلات هادئة وواضحة.',
      dateLabel: 'الأحد، ٢٠ ديسمبر ٢٠٢٦',
      adminView: 'عرض الإدارة',
      teacherView: 'عرض المعلم',
      takeAttendance: 'تسجيل الحضور',
      todaysClasses: 'حصص اليوم',
      totalClasses: 'الفصول النشطة',
      totalStudents: 'الطلاب المسجلون',
      todaysAttendance: 'نسبة الحضور اليوم',
      absentToday: 'الغائبون اليوم',
      openStudents: 'الطلاب',
      openAttendance: 'الحضور',
      publishedExams: 'الكشوف المنشورة',
      quickOverview: 'نظرة عامة على المدرسة',
      studentsUnit: 'طالب',
      shiftMorning: 'الفترة الصباحية',
      shiftAfternoon: 'الفترة المسائية',
      recentHighlights: 'آخر الإعلانات',
      viewAllClasses: 'إدارة الفصول',
      viewAccounts: 'إدارة الحسابات',
    },
    classes: {
      subtitle: 'تنظيم الصفوف والشعب والفترات والمعلمين المسؤولين.',
      addClass: '+ إضافة فصل',
      responsibleTeacher: 'المعلم المسؤول',
      studentsCount: 'طالب',
      viewStudents: 'عرض الطلاب',
      section: 'الشعبة',
      panelTitle: 'إضافة فصل جديد',
      level: 'المرحلة',
      grade: 'الصف',
      shift: 'الفترة',
      teacher: 'المعلم المسؤول',
      saveClass: 'حفظ الفصل',
      cancel: 'إلغاء',
      allLevels: 'الكل',
      kg: 'روضة',
      primary: 'ابتدائي',
      secondary: 'ثانوي',
      morning: 'صباحي',
      afternoon: 'مسائي',
      engagementTitle: 'تفاعل وتقييم الفصول',
      engagementSubtitle: 'متابعة الحضور ونتائج الامتحانات ومؤشر الأداء الشامل لكل فصل',
      tabComparison: 'المقارنة',
      tabTrend: 'التطور الأسبوعي',
      tabHealth: 'الصحة والترتيب',
      avgAttendance: 'متوسط الحضور',
      avgExams: 'متوسط الامتحانات',
      topClass: 'أفضل فصل',
      needsFollowUp: 'يحتاج متابعة',
      ratingExcellent: 'ممتاز',
      ratingGood: 'جيد',
      engagementScore: 'التقييم',
      targetLine: 'الهدف 85%',
      attendanceTrend: 'مؤشر الحضور',
    },
    students: {
      subtitle: 'سجل الطلاب المرتبط مباشرة بكشوف الحضور والاختبارات.',
      classFilter: 'الفصل',
      searchPlaceholder: 'ابحث عن طالب أو ولي أمر…',
      registerStudent: '+ تسجيل طالب',
      pasteList: 'لصق قائمة أسماء',
      studentName: 'الاسم الكامل',
      idCol: 'الرقم',
      gender: 'الجنس',
      birthDate: 'تاريخ الميلاد',
      classSection: 'الفصل والشعبة',
      guardian: 'ولي الأمر والهاتف',
      attendancePct: 'الحضور',
      actions: 'النتائج',
      viewResults: 'عرض التقرير',
      formTitle: 'تسجيل طالب جديد',
      fullName: 'الاسم الكامل',
      female: 'أنثى',
      male: 'ذكر',
      guardianName: 'اسم ولي الأمر',
      guardianPhone: 'هاتف ولي الأمر',
      saveStudent: 'حفظ الطالب',
      pasteTitle: 'لصق قائمة أسماء',
      pasteHint: 'ضع اسماً واحداً في كل سطر ليتم إضافتهم جميعاً إلى الفصل المحدد.',
      pastePlaceholder: 'أمينة فرح يوسف\nداويت ليما بيكيلي\nمريم عبدي حسن',
      addNames: 'إضافة الطلاب',
      detectedCount: 'اسم تم اكتشافه',
      emptyState: 'لا يوجد طلاب مطابقون للبحث.',
    },
    attendance: {
      subtitle: 'جدول الحضور اليومي بنقرة واحدة ومتزامن مع نتائج الطالب.',
      classSelector: 'الفصل',
      weekSelector: 'الأسبوع',
      markAllPresent: 'تحديد الجميع حاضر',
      allChangesSaved: 'تم حفظ جميع التغييرات',
      saving: 'جارٍ الحفظ…',
      classAttendanceToday: 'حضور الفصل اليوم',
      absentStudents: 'الطلاب الغائبون',
      studentName: 'اسم الطالب',
      rateCol: 'النسبة',
      present: 'حاضر',
      absent: 'غائب',
      late: 'متأخر',
      excused: 'بعذر',
      clickTip: 'انقر على أي خلية للتبديل: حاضر ← غائب ← متأخر ← بعذر.',
      days: { Mon: 'إثنين', Tue: 'ثلاثاء', Wed: 'أربعاء', Thu: 'خميس', Fri: 'جمعة' },
    },
    exams: {
      subtitle: 'جدول درجات قابل للتعديل. بدّل إلى منشور لتظهر الدرجات في نتائج الطالب.',
      newSheet: '+ كشف جديد',
      addColumn: '+ إضافة مادة',
      draft: 'مسودة',
      published: 'منشور',
      publishedNotice: 'ظاهر في نتائج الطالب',
      draftNotice: 'مخفي حتى النشر',
      studentName: 'اسم الطالب',
      total: 'المجموع',
      average: 'المعدل',
      newSheetTitle: 'كشف اختبارات جديد',
      sheetNameLabel: 'اسم الكشف',
      createSheet: 'إنشاء الكشف',
      newColumnTitle: 'إضافة عمود مادة',
      subjectLabel: 'اسم المادة',
      maxScoreLabel: 'الدرجة القصوى',
      createColumn: 'إضافة',
      autosave: 'تم حفظ جميع التغييرات',
      classLabel: 'الفصل',
    },
    results: {
      subtitle: 'تقرير الطالب وولي الأمر للقراءة فقط.',
      studentSelector: 'سجل الطالب',
      attendanceRate: 'نسبة الحضور العامة',
      weeklyChart: 'مخطط الحضور الأسبوعي',
      publishedMarks: 'الدرجات المنشورة',
      noPublishedMarks: 'لم تُنشر أي كشوف اختبارات لهذا الفصل بعد.',
      announcements: 'إعلانات المدرسة',
      subject: 'المادة',
      score: 'الدرجة',
      max: 'من',
      total: 'المجموع',
      average: 'المعدل',
      guardianLabel: 'ولي الأمر',
      termLabel: 'الفصل الأول · ٢٠٢٦–٢٠٢٧',
      presentDays: 'أيام حضور',
    },
    accounts: {
      subtitle: 'سجل بيانات الدخول للمعلمين والطلاب (للإدارة فقط).',
      teachersTab: 'المعلمون',
      studentsTab: 'الطلاب',
      createLogin: '+ إنشاء دخول',
      printCards: 'طباعة البطاقات',
      nameCol: 'الاسم',
      classCol: 'الفصل / الدور',
      usernameCol: 'اسم المستخدم',
      passwordCol: 'كلمة المرور',
      statusCol: 'الحالة',
      actionsCol: 'إجراءات',
      active: 'نشط',
      disabled: 'معطّل',
      resetPassword: 'إعادة ضبط الرمز',
      disable: 'تعطيل',
      enable: 'تفعيل',
      showPassword: 'إظهار الرمز',
      hidePassword: 'إخفاء الرمز',
      createTitle: 'إنشاء حساب دخول جديد',
      accountType: 'نوع الحساب',
      selectPerson: 'اختر الشخص',
      generatedHint: 'يتم إنشاء اسم مستخدم ورمز دخول من ٦ أرقام تلقائياً.',
      saveAccount: 'إنشاء الحساب',
      printTitle: 'بطاقات الدخول القابلة للطباعة',
      printNow: 'طباعة البطاقات',
      close: 'إغلاق',
      pinLabel: 'الرمز',
    },
    reminders: {
      subtitle: 'عداد تنازلي مباشر وجدول مواعيد الامتحانات القادمة.',
      readOnlyBadge: 'للمشاهدة فقط',
      readOnlyNotice: 'مواعيد الامتحانات معتمدة من إدارة المدرسة — للعرض فقط دون تعديل.',
      nextExamLabel: 'أقرب امتحان قادم',
      countdownTitle: 'يبدأ خلال',
      days: 'يوم',
      hours: 'ساعة',
      minutes: 'دقيقة',
      startsToday: 'اليوم',
      completed: 'انتهى',
      addReminder: '+ إضافة تذكير',
      editReminder: 'تعديل التذكير',
      deleteReminder: 'حذف',
      confirmDelete: 'تأكيد الحذف؟',
      allClasses: 'جميع الفصول',
      allTypes: 'كل الأنواع',
      filterAll: 'الكل',
      filterUpcoming: 'القادمة',
      filterPast: 'السابقة',
      noReminders: 'لا توجد تذكيرات امتحانات مسجلة في هذا التصنيف.',
      titleLabel: 'عنوان الامتحان',
      titlePlaceholder: 'مثال: بداية امتحانات نهاية الفصل الأول',
      subjectLabel: 'المادة',
      subjectPlaceholder: 'مثال: الرياضيات أو جميع المواد',
      typeLabel: 'نوع الامتحان',
      targetClassLabel: 'الفصل المستهدف',
      dateLabel: 'يوم الامتحان',
      startTimeLabel: 'وقت البداية',
      endTimeLabel: 'وقت الانتهاء (اختياري)',
      roomLabel: 'القاعة / الفصل',
      roomPlaceholder: 'مثال: القاعة الكبرى · غرفة 101',
      notesLabel: 'ملاحظات وتعليمات',
      notesPlaceholder: 'أدوات مطلوبة أو تنبيهات مهمة للطلاب…',
      visibleLabel: 'إظهار للمعلمين والطلاب',
      publishedStatus: 'ظاهر للجميع',
      hiddenStatus: 'مخفي (مسودة)',
      saveReminder: 'حفظ التذكير',
      viewAll: 'عرض كل المواعيد',
      types: {
        Quiz: 'اختبار قصير',
        Midterm: 'نصفي',
        Final: 'نهائي',
        Practical: 'عملي',
        Other: 'امتحان',
      },
    },
    teachers: {
      subtitleAdmin: 'جدول حصص المعلمين الأسبوعي (الحصص ١–٦ وأوقات الراحة) وحضور وغياب المعلمين الخاص بالإدارة.',
      subtitleTeacher: 'جدول حصصك الأسبوعي الخاص بك فقط (من الحصة ١ حتى الحصة ٦ وأوقات الراحة).',
      timetableTab: 'جدول الحصص الأسبوعي',
      attendanceTab: 'حضور وغياب المعلمين (للمدير فقط)',
      addTeacher: '+ إضافة معلم',
      addTeacherTitle: 'إضافة معلم جديد',
      teacherName: 'الاسم الكامل',
      subjectLabel: 'المادة الأساسية',
      phoneLabel: 'رقم الهاتف',
      homeClassLabel: 'الفصل المسؤول عنه',
      saveTeacher: 'حفظ المعلم',
      selectTeacher: 'المعلم',
      includeSaturday: 'إظهار السبت',
      readOnlyHint: 'يديره المدير فقط — اضغط على أي حصة للانتقال مباشرة إلى الفصل.',
      periodCol: 'الحصة والوقت',
      freeSlot: 'حصة فراغ',
      clickToAssign: 'اضغط لتحديد حصة',
      assignTitle: 'تعيين حصة في الجدول',
      classLabel: 'الفصل',
      roomLabel: 'القاعة / المختبر',
      notesLabel: 'ملاحظات (اختياري)',
      saveSlot: 'حفظ الحصة',
      clearSlot: 'إزالة الحصة',
      conflictWarning: 'تنبيه تعارض: هذا الفصل مسند في نفس الوقت إلى',
      breakMorning: 'استراحة الصباح',
      breakLunch: 'استراحة الغداء والصلاة',
      breakTag: 'استراحة',
      weeklyPeriods: 'حصة / أسبوع',
      assignedClasses: 'الفصل الأساسي',
      teacherAttendanceTitle: 'سجل حضور وغياب المعلمين',
      teacherAttendanceToday: 'نسبة حضور المعلمين اليوم',
      absentTeachers: 'المعلمون الغائبون',
      teacherNameCol: 'اسم المعلم',
      adminOnlyPrivate: 'سجل خاص بالمدير فقط — لا يظهر للمعلمين ولا للطلاب أبداً.',
      periods: {
        p1: 'الحصة الأولى',
        p2: 'الحصة الثانية',
        p3: 'الحصة الثالثة',
        p4: 'الحصة الرابعة',
        p5: 'الحصة الخامسة',
        p6: 'الحصة السادسة',
      },
      days: {
        Mon: 'الإثنين',
        Tue: 'الثلاثاء',
        Wed: 'الأربعاء',
        Thu: 'الخميس',
        Fri: 'الجمعة',
        Sat: 'السبت',
      },
    },
  },
};
