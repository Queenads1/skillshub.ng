import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mockCourses } from "../data/mockCourses";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://skillshub-ng.onrender.com/api";

function getAuthHeaders() {
  const token = localStorage.getItem("skillshub_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

const TIMEFRAME_OPTIONS = [
  { id: "7d", label: "Last 7 Days", days: 7 },
  { id: "14d", label: "Last 2 Weeks", days: 14 },
  { id: "30d", label: "Last 1 Month", days: 30 },
  { id: "60d", label: "Last 2 Months", days: 60 },
  { id: "365d", label: "Last 1 Year", days: 365 },
  { id: "all", label: "All Time", days: null }
];

function filterByTimeframe(records, timeframeId) {
  const option = TIMEFRAME_OPTIONS.find((t) => t.id === timeframeId);
  if (!option || !option.days) return records;
  const cutoff = Date.now() - option.days * 24 * 60 * 60 * 1000;
  return records.filter((item) => {
    if (!item.enrolled_at) return true;
    const ts = new Date(item.enrolled_at).getTime();
    return Number.isNaN(ts) ? true : ts >= cutoff;
  });
}

function buildChartBuckets(records, timeframeId) {
  const bucketCount = timeframeId === "7d" ? 7 : timeframeId === "14d" ? 7 : 6;
  const option = TIMEFRAME_OPTIONS.find((t) => t.id === timeframeId);
  const totalDays = option?.days || 180;
  const stepMs = (totalDays * 24 * 60 * 60 * 1000) / bucketCount;
  const now = Date.now();

  const buckets = Array.from({ length: bucketCount }, (_, idx) => {
    const start = now - (bucketCount - idx) * stepMs;
    const end = now - (bucketCount - idx - 1) * stepMs;
    const labelDate = new Date(end);
    const label =
      timeframeId === "365d" || timeframeId === "all"
        ? labelDate.toLocaleDateString("en-NG", { month: "short", year: "2-digit" })
        : labelDate.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
    return { label, start, end, revenue: 0, students: 0 };
  });

  records.forEach((r) => {
    const ts = r.enrolled_at ? new Date(r.enrolled_at).getTime() : now;
    const amt = Number(r.amount_paid || r.price || 0);
    const target =
      buckets.find((b) => ts >= b.start && ts <= b.end) || buckets[buckets.length - 1];
    if (target) {
      target.revenue += amt;
      target.students += 1;
    }
  });

  return buckets;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const savedAdmin = JSON.parse(localStorage.getItem("skillshub_user") || "{}");

  const [overview, setOverview] = useState({
    users: [],
    courses: [],
    enrollments: [],
    messages: [],
    subRole: savedAdmin.subRole || "Super Admin",
    isSuperAdmin: !savedAdmin.subRole || savedAdmin.subRole === "Super Admin"
  });

  const [activeTab, setActiveTab] = useState(
    !savedAdmin.subRole || savedAdmin.subRole === "Super Admin" ? "overview" : "support"
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Filters & Search
  const [adminTimeframe, setAdminTimeframe] = useState("30d");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [courseSearch, setCourseSearch] = useState("");
  const [enrollmentSearch, setEnrollmentSearch] = useState("");
  const [ticketFilter, setTicketFilter] = useState("all");
  const [ticketSearch, setTicketSearch] = useState("");

  // Banner: { type: "success" | "error", text: string } | null
  const [statusBanner, setStatusBanner] = useState(null);
  const [resolvedTicketIds, setResolvedTicketIds] = useState([]);

  // Sub-Admin / Staff Team Creator State
  const [subAdminName, setSubAdminName] = useState("");
  const [subAdminEmail, setSubAdminEmail] = useState("");
  const [subAdminPassword, setSubAdminPassword] = useState("");
  const [subAdminRoleTitle, setSubAdminRoleTitle] = useState("Customer Support Lead");
  const [creatingSubAdmin, setCreatingSubAdmin] = useState(false);

  // Admin Course Upload / Edit State
  const [courseFormId, setCourseFormId] = useState(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseCategory, setCourseCategory] = useState("CAC & Compliance");
  const [coursePrice, setCoursePrice] = useState("20000");
  const [courseInstructor, setCourseInstructor] = useState("Queen Corporate Faculty");
  const [courseVideoUrl, setCourseVideoUrl] = useState("");
  const [courseDescription, setCourseDescription] = useState("");

  // Admin Manual Student Enrollment / Access Grant State
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [grantNote, setGrantNote] = useState("Manual Payment Verified");

  const showSuccess = (text) => setStatusBanner({ type: "success", text });
  const showError = (text) => setStatusBanner({ type: "error", text });

  const loadAdminData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/overview`, {
        headers: getAuthHeaders()
      });
      if (res.status === 401) {
        localStorage.removeItem("skillshub_token");
        localStorage.removeItem("skillshub_user");
        navigate("/admin-login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        const resolvedSubRole = data.subRole || savedAdmin.subRole || "Super Admin";
        const superFlag =
          typeof data.isSuperAdmin === "boolean"
            ? data.isSuperAdmin
            : !resolvedSubRole || resolvedSubRole === "Super Admin";

        setOverview({
          users: data.users || [],
          courses: data.courses || [],
          enrollments: data.enrollments || [],
          messages: data.messages || [],
          subRole: resolvedSubRole,
          isSuperAdmin: superFlag
        });

        if (!superFlag) {
          setActiveTab((prev) =>
            prev === "overview" || prev === "users" ? "support" : prev
          );
        }
      }
    } catch (err) {
      console.error("Failed to fetch admin overview:", err);
    } finally {
      setSyncing(false);
    }
  }, [navigate, savedAdmin.subRole]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/admin/overview`, { headers: getAuthHeaders() })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          localStorage.removeItem("skillshub_token");
          localStorage.removeItem("skillshub_user");
          navigate("/admin-login");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (cancelled) return;
          const resolvedSubRole = data.subRole || savedAdmin.subRole || "Super Admin";
          const superFlag =
            typeof data.isSuperAdmin === "boolean"
              ? data.isSuperAdmin
              : !resolvedSubRole || resolvedSubRole === "Super Admin";

          setOverview({
            users: data.users || [],
            courses: data.courses || [],
            enrollments: data.enrollments || [],
            messages: data.messages || [],
            subRole: resolvedSubRole,
            isSuperAdmin: superFlag
          });

          if (!superFlag) {
            setActiveTab((prev) =>
              prev === "overview" || prev === "users" ? "support" : prev
            );
          }
        }
      })
      .catch((err) => {
        console.error("Failed to fetch admin overview:", err);
      });
    return () => {
      cancelled = true;
    };
  }, [navigate, savedAdmin.subRole]);

  const handleManualSync = () => {
    setSyncing(true);
    loadAdminData();
  };

  const handleLogout = () => {
    localStorage.removeItem("skillshub_token");
    localStorage.removeItem("skillshub_user");
    navigate("/admin-login");
  };

  const handleSelectNav = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  const handleCreateSubAdmin = async (e) => {
    e.preventDefault();
    setCreatingSubAdmin(true);
    setStatusBanner(null);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/sub-admins`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          fullName: subAdminName.trim(),
          email: subAdminEmail.trim().toLowerCase(),
          password: subAdminPassword,
          subRole: subAdminRoleTitle
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showError(data.message || "Could not create sub-admin account.");
      } else {
        await loadAdminData();
        showSuccess(
          `Created Sub-Admin "${subAdminName}" (${subAdminRoleTitle}) — they can now sign in at /admin-login.`
        );
        setSubAdminName("");
        setSubAdminEmail("");
        setSubAdminPassword("");
      }
    } catch {
      showError("Network error creating sub-admin.");
    } finally {
      setCreatingSubAdmin(false);
    }
  };

  const resetCourseForm = () => {
    setCourseFormId(null);
    setCourseTitle("");
    setCourseCategory("CAC & Compliance");
    setCoursePrice("20000");
    setCourseInstructor("Queen Corporate Faculty");
    setCourseVideoUrl("");
    setCourseDescription("");
  };

  const startEditingCourse = (c) => {
    setCourseFormId(c.id);
    setCourseTitle(c.title);
    setCourseCategory(c.category);
    setCoursePrice(String(c.price));
    setCourseInstructor(c.instructor_name || c.instructor || "SkillsHub Faculty");
    setCourseVideoUrl(c.video_url || "");
    setCourseDescription(c.description || "");
    setActiveTab("courses");
    setSidebarOpen(false);
  };

  const handleAdminSaveCourse = async (e) => {
    e.preventDefault();
    const payload = {
      title: courseTitle,
      category: courseCategory,
      price: Number(coursePrice),
      instructorName: courseInstructor,
      instructor_name: courseInstructor,
      videoUrl: courseVideoUrl,
      description: courseDescription
    };

    try {
      const url = courseFormId
        ? `${API_BASE_URL}/courses/${courseFormId}`
        : `${API_BASE_URL}/courses`;
      const method = courseFormId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        await loadAdminData();
        showSuccess(
          courseFormId
            ? `Updated "${courseTitle}" (Instructor: ${courseInstructor}) in database.`
            : `Published new course "${courseTitle}" assigned to ${courseInstructor}.`
        );
        resetCourseForm();
        return;
      }
      const errData = await res.json().catch(() => ({}));
      showError(errData.message || "Could not save course to database.");
      return;
    } catch {
      // Fallback to immediate state update if server is offline
    }

    if (courseFormId) {
      setOverview((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id === courseFormId
            ? {
                ...c,
                title: courseTitle,
                category: courseCategory,
                price: Number(coursePrice),
                instructor_name: courseInstructor,
                video_url: courseVideoUrl,
                description: courseDescription
              }
            : c
        )
      }));
      showSuccess(`Updated "${courseTitle}" locally.`);
    } else {
      const newCourse = {
        id: Date.now(),
        title: courseTitle,
        category: courseCategory,
        price: Number(coursePrice),
        instructor_name: courseInstructor,
        video_url: courseVideoUrl,
        description: courseDescription
      };
      setOverview((prev) => ({ ...prev, courses: [newCourse, ...prev.courses] }));
      showSuccess(`Published "${courseTitle}" locally.`);
    }
    resetCourseForm();
  };

  const handleDeleteCourse = async (course) => {
    try {
      const res = await fetch(`${API_BASE_URL}/courses/${course.id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.message || "Could not remove course.");
        return;
      }
    } catch {
      // Immediate UI fallback
    }
    setOverview((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== course.id)
    }));
    showSuccess(`Removed course "${course.title}" from catalog.`);
  };

  const handleGrantStudentAccess = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) return;

    const student = overview.users.find((u) => String(u.id) === String(selectedStudentId));
    const allCourses = [...overview.courses, ...mockCourses];
    const course = allCourses.find((c) => String(c.id) === String(selectedCourseId));
    if (!student || !course) return;

    try {
      const res = await fetch(`${API_BASE_URL}/admin/enrollments/grant`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: student.id,
          courseId: course.id,
          title: course.title,
          category: course.category,
          instructor: course.instructor_name || course.instructor || "SkillsHub.ng Faculty",
          price: Number(course.price || 0),
          description: course.description || "",
          videoUrl: course.video_url || "",
          paymentReference: grantNote || "ADMIN_GRANTED"
        })
      });
      if (res.ok) {
        await loadAdminData();
        showSuccess(`Unlocked "${course.title}" for ${student.full_name} (${student.email}).`);
        setSelectedCourseId("");
        return;
      }
      const errData = await res.json().catch(() => ({}));
      showError(errData.message || "Could not unlock course.");
      return;
    } catch {
      // Immediate state update fallback
    }

    const newEnrollment = {
      id: Date.now(),
      user_id: student.id,
      student_name: student.full_name,
      student_email: student.email,
      course_id: course.id,
      course_title: course.title,
      amount_paid: Number(course.price || 0),
      payment_reference: grantNote || "ADMIN_GRANTED"
    };
    setOverview((prev) => ({
      ...prev,
      enrollments: [newEnrollment, ...prev.enrollments]
    }));
    showSuccess(`Unlocked "${course.title}" for ${student.full_name}.`);
    setSelectedCourseId("");
  };

  const handleRevokeAccess = async (enrollment) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/enrollments/${enrollment.id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.message || "Failed to revoke course access.");
        return;
      }
    } catch {
      // Immediate UI fallback
    }
    setOverview((prev) => ({
      ...prev,
      enrollments: prev.enrollments.filter((enr) => enr.id !== enrollment.id)
    }));
    showSuccess(`Revoked course access for ${enrollment.student_name || "Student"}.`);
  };

  const handleRoleChange = async (userId, newRole, subRole = null) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: newRole, subRole })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.message || "Could not update user role.");
        return;
      }
    } catch {
      // Immediate state update fallback
    }
    setOverview((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? { ...u, role: newRole, sub_role: newRole === "admin" ? subRole || u.sub_role || "Sub-Admin" : null }
          : u
      )
    }));
    showSuccess(`Updated user #${userId} role to ${newRole.toUpperCase()}${subRole ? ` (${subRole})` : ""}.`);
  };

  const handleRemoveUser = async (user) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${user.id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.message || "Could not remove user.");
        return;
      }
    } catch {
      // Immediate state update fallback
    }
    setOverview((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== user.id)
    }));
    showSuccess(`Removed user "${user.full_name}" from platform.`);
  };

  const handleToggleResolveTicket = (msgId) => {
    setResolvedTicketIds((prev) =>
      prev.includes(msgId) ? prev.filter((id) => id !== msgId) : [...prev, msgId]
    );
  };

  const handleDeleteMessage = async (msgId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/support/${msgId}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.message || "Could not delete ticket.");
        return;
      }
    } catch {
      // Immediate state update fallback
    }
    setOverview((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== msgId)
    }));
    showSuccess(`Support ticket #${msgId} deleted.`);
  };

  // Derived Datasets & Metrics
  const allCourses = [...overview.courses, ...mockCourses];
  const studentUsers = overview.users.filter((u) => u.role === "student");
  const instructorCount = overview.users.filter((u) => u.role === "instructor").length;
  const adminTeamCount = overview.users.filter((u) => u.role === "admin").length;

  const filteredAdminEnrollments = filterByTimeframe(overview.enrollments, adminTimeframe);
  const totalRevenueGenerated = filteredAdminEnrollments.reduce(
    (sum, enr) => sum + Number(enr.amount_paid || enr.price || 0),
    0
  );
  const adminChartData = buildChartBuckets(filteredAdminEnrollments, adminTimeframe);
  const maxAdminChartRevenue = Math.max(1, ...adminChartData.map((b) => b.revenue));

  const filteredUsers = overview.users.filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (u.full_name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.sub_role || "").toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const filteredDbCourses = overview.courses.filter((c) => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.title || "").toLowerCase().includes(q) ||
      (c.category || "").toLowerCase().includes(q) ||
      (c.instructor_name || "").toLowerCase().includes(q)
    );
  });

  const filteredEnrollmentsList = overview.enrollments.filter((enr) => {
    const q = enrollmentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (enr.student_name || "").toLowerCase().includes(q) ||
      (enr.student_email || "").toLowerCase().includes(q) ||
      (enr.course_title || "").toLowerCase().includes(q) ||
      (enr.payment_reference || "").toLowerCase().includes(q)
    );
  });

  const filteredTickets = overview.messages.filter((m) => {
    const isResolved = resolvedTicketIds.includes(m.id);
    const matchesStatus =
      ticketFilter === "all" ||
      (ticketFilter === "open" && !isResolved) ||
      (ticketFilter === "resolved" && isResolved);
    const q = ticketSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (m.subject || "").toLowerCase().includes(q) ||
      (m.full_name || m.name || "").toLowerCase().includes(q) ||
      (m.email || "").toLowerCase().includes(q) ||
      (m.message || "").toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const currentSubRole = overview.subRole || "Super Admin";
  const isSuperAdmin = overview.isSuperAdmin;

  const canAccessOverview = isSuperAdmin;
  const canAccessCourses =
    isSuperAdmin ||
    currentSubRole === "Operations Manager" ||
    currentSubRole === "Course & Curriculum Manager";
  const canAccessStudentEnrollments =
    isSuperAdmin ||
    currentSubRole === "Customer Support Lead" ||
    currentSubRole === "Operations Manager" ||
    currentSubRole === "Finance & Admissions Officer";
  const canManageUsersAndSubAdmins = isSuperAdmin;

  const navGroups = [
    {
      label: "Workspace",
      items: [
        { id: "overview", label: "Executive Insights", icon: "📊", allowed: canAccessOverview }
      ]
    },
    {
      label: "Academy Operations",
      items: [
        { id: "courses", label: "Courses & Curriculum", icon: "📚", badge: overview.courses.length, allowed: canAccessCourses },
        { id: "access", label: "Student Enrollments", icon: "🔑", badge: overview.enrollments.length, allowed: canAccessStudentEnrollments }
      ]
    },
    {
      label: "Governance & Support",
      items: [
        { id: "users", label: "Sub-Admins & Users", icon: "👥", badge: overview.users.length, allowed: canManageUsersAndSubAdmins },
        { id: "support", label: "Support Desk", icon: "📩", badge: overview.messages.length, allowed: true }
      ]
    }
  ]
    .map((g) => ({ ...g, items: g.items.filter((i) => i.allowed) }))
    .filter((g) => g.items.length > 0);

  const flatNavItems = navGroups.flatMap((g) => g.items);

  return (
    <div className="dashboard-layout admin-layout" style={{ minHeight: "100vh", background: "#f1f5f9" }}>
      {/* Mobile / Tablet Sticky Topbar */}
      <div className="portal-mobile-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <button
            type="button"
            className="portal-mobile-menu-btn"
            aria-label="Open admin navigation"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          <div>
            <div style={{ fontSize: "0.68rem", color: "#fbbf24", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Executive Command
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 700 }}>
              {flatNavItems.find((n) => n.id === activeTab)?.label || "Admin Portal"}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleManualSync}
          className="btn-outline"
          style={{ background: "transparent", color: "#ffffff", borderColor: "rgba(251,191,36,0.5)", padding: "0.4rem 0.7rem", fontSize: "0.78rem" }}
        >
          {syncing ? "Syncing..." : "↻ Sync"}
        </button>
      </div>

      {/* Backdrop for Mobile Drawer */}
      <div
        className={`portal-sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Executive Sidebar */}
      <aside
        className={`dashboard-sidebar admin-sidebar ${sidebarOpen ? "open" : ""}`}
        style={{
          background: "linear-gradient(180deg, #07192c 0%, #0a2540 100%)",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "1.4rem 1rem"
        }}
      >
        <div>
          <div style={{ padding: "0 0.5rem 1rem", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "0.85rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
            <div>
              <div style={{ fontSize: "1.25rem", fontWeight: 800 }}>
                SkillsHub<span style={{ color: "#f59e0b" }}>.ng</span>
              </div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "0.2rem" }}>
                Executive Command Centre
              </div>
            </div>
            <button
              type="button"
              className="portal-sidebar-close"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
            >
              ✕
            </button>
          </div>

          {navGroups.map((group) => (
            <div key={group.label} style={{ marginBottom: "0.35rem" }}>
              <div className="admin-nav-section-label">{group.label}</div>
              <nav className="sidebar-nav admin-nav-list" style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                {group.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.45rem",
                        padding: "0.68rem 0.85rem",
                        borderRadius: "10px",
                        border: "none",
                        background: active ? "#f59e0b" : "transparent",
                        color: active ? "#0a2540" : "#e2e8f0",
                        fontWeight: active ? 700 : 500,
                        fontSize: "0.88rem",
                        cursor: "pointer",
                        textAlign: "left"
                      }}
                    >
                      <span>{item.icon} &nbsp;{item.label}</span>
                      {typeof item.badge === "number" && (
                        <span
                          style={{
                            fontSize: "0.74rem",
                            padding: "0.12rem 0.5rem",
                            borderRadius: "999px",
                            background: active ? "#0a2540" : "rgba(255,255,255,0.14)",
                            color: "#ffffff",
                            fontWeight: 700
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "0.9rem", marginTop: "1rem" }}>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginBottom: "0.65rem", padding: "0 0.25rem" }}>
            Signed in as <strong style={{ color: "#ffffff" }}>{savedAdmin.fullName || "Admin"}</strong>
            <div style={{ fontSize: "0.72rem", color: "#fbbf24", fontWeight: 700, marginTop: "0.15rem" }}>
              Role: {currentSubRole}
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Link
              to="/"
              style={{
                flex: 1,
                textAlign: "center",
                padding: "0.55rem",
                borderRadius: "8px",
                background: "rgba(255,255,255,0.1)",
                color: "#ffffff",
                fontSize: "0.82rem",
                fontWeight: 600,
                textDecoration: "none"
              }}
            >
              ↗ Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                flex: 1,
                padding: "0.55rem",
                borderRadius: "8px",
                border: "1px solid rgba(248,113,113,0.45)",
                background: "rgba(239,68,68,0.15)",
                color: "#fecaca",
                fontWeight: 600,
                fontSize: "0.82rem",
                cursor: "pointer"
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Executive Workspace */}
      <div className="dashboard-main admin-main">
        <div className="admin-topbar">
          <div>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#d97706", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              SKILLSHUB.NG GOVERNANCE &amp; ANALYTICS • {currentSubRole.toUpperCase()}
            </span>
            <h1 style={{ fontSize: "clamp(1.35rem, 2.5vw, 1.7rem)", color: "#0a2540", marginTop: "0.2rem" }}>
              {flatNavItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            {canAccessCourses && activeTab !== "courses" && (
              <button type="button" onClick={() => handleSelectNav("courses")} className="btn-primary" style={{ padding: "0.52rem 0.95rem", fontSize: "0.84rem" }}>
                + Upload Course
              </button>
            )}
            <button type="button" onClick={handleManualSync} className="btn-outline" style={{ background: "#ffffff", padding: "0.52rem 0.95rem", fontSize: "0.84rem" }}>
              {syncing ? "Syncing..." : "↻ Sync Live Data"}
            </button>
          </div>
        </div>

        {statusBanner && (
          <div
            style={{
              background: statusBanner.type === "error" ? "#fef2f2" : "#dcfce7",
              color: statusBanner.type === "error" ? "#b91c1c" : "#166534",
              border: `1px solid ${statusBanner.type === "error" ? "#fecaca" : "#86efac"}`,
              padding: "0.75rem 1rem",
              borderRadius: "10px",
              marginBottom: "1.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "0.75rem",
              fontWeight: 600,
              fontSize: "0.9rem"
            }}
          >
            <span>{statusBanner.type === "error" ? "⚠ " : "✓ "}{statusBanner.text}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontWeight: 800,
                color: statusBanner.type === "error" ? "#b91c1c" : "#166534"
              }}
            >
              ✕
            </button>
          </div>
        )}

        {/* TAB 1: EXECUTIVE INSIGHTS */}
        {activeTab === "overview" && (
          <div>
            <div className="panel-card" style={{ padding: "1rem 1.25rem", marginBottom: "1.35rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              <span style={{ fontWeight: 700, color: "#0a2540", fontSize: "0.9rem" }}>
                📅 Analytics Timeframe:
              </span>
              <div className="filter-bar">
                {TIMEFRAME_OPTIONS.map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setAdminTimeframe(tf.id)}
                    style={{
                      padding: "0.42rem 0.85rem",
                      borderRadius: "999px",
                      border: adminTimeframe === tf.id ? "none" : "1px solid #cbd5e1",
                      background: adminTimeframe === tf.id ? "#0a2540" : "#f8fafc",
                      color: adminTimeframe === tf.id ? "#ffffff" : "#334155",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      cursor: "pointer"
                    }}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="kpi-grid" style={{ marginBottom: "1.5rem" }}>
              <div className="kpi-card" style={{ borderTop: "3px solid #0a2540" }}>
                <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 700 }}>
                  REVENUE ({TIMEFRAME_OPTIONS.find((t) => t.id === adminTimeframe)?.label.toUpperCase()})
                </div>
                <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  ₦{totalRevenueGenerated.toLocaleString()}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#16a34a", fontWeight: 600 }}>
                  {filteredAdminEnrollments.length} Enrollment(s) in Period
                </div>
              </div>

              <div className="kpi-card" style={{ borderTop: "3px solid #f59e0b" }}>
                <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 700 }}>REGISTERED USERS &amp; TEAM</div>
                <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  {overview.users.length}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#475569" }}>
                  {studentUsers.length} Students • {instructorCount} Tutors • {adminTeamCount} Admins
                </div>
              </div>

              <div className="kpi-card" style={{ borderTop: "3px solid #16a34a" }}>
                <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 700 }}>PUBLISHED COURSES</div>
                <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  {allCourses.length}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#475569" }}>
                  {overview.courses.length} Live MySQL • {mockCourses.length} Core
                </div>
              </div>

              <div className="kpi-card" style={{ borderTop: "3px solid #d97706" }}>
                <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 700 }}>SUPPORT INQUIRIES</div>
                <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#0a2540", margin: "0.3rem 0" }}>
                  {overview.messages.length}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#d97706", fontWeight: 600 }}>
                  {Math.max(0, overview.messages.length - resolvedTicketIds.length)} Open Ticket(s)
                </div>
              </div>
            </div>

            <div className="panel-card" style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ color: "#0a2540", marginBottom: "1rem" }}>
                Platform Revenue &amp; Student Sign-Ups ({TIMEFRAME_OPTIONS.find((t) => t.id === adminTimeframe)?.label})
              </h3>
              <div style={{ overflowX: "auto" }}>
                <div style={{ minWidth: "340px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: `repeat(${adminChartData.length}, minmax(36px, 1fr))`, gap: "0.5rem", alignItems: "end", height: "190px", padding: "1rem 0.25rem 0", borderBottom: "2px solid #e2e8f0" }}>
                    {adminChartData.map((bar, idx) => {
                      const heightPct = bar.revenue > 0 ? Math.max(14, Math.round((bar.revenue / maxAdminChartRevenue) * 100)) : 6;
                      return (
                        <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end" }}>
                          <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "#0a2540", marginBottom: "0.3rem" }}>
                            {bar.revenue > 0 ? `₦${(bar.revenue / 1000).toFixed(0)}k` : "₦0"}
                          </span>
                          <div
                            title={`${bar.label}: ${bar.students} student(s) • ₦${bar.revenue.toLocaleString()}`}
                            style={{
                              width: "100%",
                              maxWidth: "46px",
                              height: `${heightPct}%`,
                              background: bar.revenue > 0 ? "linear-gradient(180deg, #f59e0b 0%, #0a2540 100%)" : "#e2e8f0",
                              borderRadius: "8px 8px 0 0",
                              transition: "height 0.3s ease"
                            }}
                          />
                          <span style={{ fontSize: "0.68rem", color: "#64748b", marginTop: "0.35rem" }}>{bar.students}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: `repeat(${adminChartData.length}, minmax(36px, 1fr))`, gap: "0.5rem", textAlign: "center", marginTop: "0.45rem" }}>
                    {adminChartData.map((bar, idx) => (
                      <div key={idx} style={{ fontSize: "0.68rem", fontWeight: 600, color: "#475569" }}>{bar.label}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="two-col">
              <div className="panel-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
                  <h3 style={{ color: "#0a2540", margin: 0 }}>Recent Student Enrollments</h3>
                  <button type="button" onClick={() => handleSelectNav("access")} className="btn-outline" style={{ padding: "0.35rem 0.75rem", fontSize: "0.78rem" }}>
                    Manage Access →
                  </button>
                </div>
                {overview.enrollments.length === 0 ? (
                  <p style={{ color: "#64748b", fontSize: "0.9rem" }}>No enrollments recorded yet.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                    {overview.enrollments.slice(0, 5).map((enr) => (
                      <div key={enr.id} style={{ padding: "0.75rem", background: "#f8fafc", borderRadius: "10px", border: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ color: "#0a2540", fontSize: "0.88rem" }}>{enr.student_name || `User #${enr.user_id}`}</strong>
                          <div style={{ fontSize: "0.78rem", color: "#64748b" }}>{enr.course_title}</div>
                        </div>
                        <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#16a34a" }}>
                          ₦{Number(enr.amount_paid || 0).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="panel-card">
                <h3 style={{ marginBottom: "1rem", color: "#0a2540" }}>Quick Administrative Controls</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
                  <button type="button" onClick={() => handleSelectNav("users")} className="btn-outline" style={{ justifyContent: "space-between", width: "100%" }}>
                    <span>🛡️ Add Sub-Admin (Support, Operations Manager)</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => handleSelectNav("courses")} className="btn-outline" style={{ justifyContent: "space-between", width: "100%" }}>
                    <span>📚 Upload Course or Edit Instructor Name</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => handleSelectNav("access")} className="btn-outline" style={{ justifyContent: "space-between", width: "100%" }}>
                    <span>🔑 Grant or Revoke Student Course Access</span>
                    <span>→</span>
                  </button>
                  <button type="button" onClick={() => handleSelectNav("support")} className="btn-outline" style={{ justifyContent: "space-between", width: "100%" }}>
                    <span>📩 Resolve Support Tickets ({overview.messages.length})</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COURSES & CURRICULUM */}
        {activeTab === "courses" && (
          <div className="two-col">
            <form
              onSubmit={handleAdminSaveCourse}
              className="panel-card"
              style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}
            >
              <h3>{courseFormId ? `Edit Course: ${courseTitle}` : "Upload New Course to Platform"}</h3>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Title *</label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g., CAC Post-Incorporation Compliance"
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Assigned Instructor Name *</label>
                <input
                  type="text"
                  required
                  value={courseInstructor}
                  onChange={(e) => setCourseInstructor(e.target.value)}
                  placeholder="Enter or edit instructor's full name"
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div className="form-grid">
                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Category *</label>
                  <select
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option>CAC &amp; Compliance</option>
                    <option>Tax &amp; SCUML</option>
                    <option>Paid Advertising</option>
                    <option>AI &amp; Content Systems</option>
                    <option>Web &amp; Tech Skills</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Price (₦) *</label>
                  <input
                    type="number"
                    required
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Video Lesson URL (YouTube / MP4)</label>
                <input
                  type="url"
                  value={courseVideoUrl}
                  onChange={(e) => setCourseVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Course Summary *</label>
                <textarea
                  rows="3"
                  required
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  placeholder="Course curriculum and learning outcomes..."
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ padding: "0.75rem" }}>
                {courseFormId ? "Save Course & Instructor Changes" : "+ Publish Course Now"}
              </button>

              {courseFormId && (
                <button type="button" onClick={resetCourseForm} className="btn-outline">
                  Cancel Edit
                </button>
              )}
            </form>

            <div className="panel-card">
              <div className="admin-toolbar">
                <h3 style={{ margin: 0 }}>Live Database Courses ({overview.courses.length})</h3>
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder="Search courses or instructor..."
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                />
              </div>

              {filteredDbCourses.length === 0 ? (
                <p style={{ color: "#64748b" }}>
                  {overview.courses.length === 0
                    ? "No custom courses in MySQL yet. Use the form on the left to publish one."
                    : "No courses matched your search."}
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  {filteredDbCourses.map((c) => (
                    <div key={c.id} style={{ padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0", background: "#f8fafc" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.6rem", flexWrap: "wrap" }}>
                        <div style={{ minWidth: 0, flex: "1 1 200px" }}>
                          <span className="course-badge">{c.category}</span>
                          <h4 style={{ marginTop: "0.3rem", color: "#0a2540" }}>{c.title}</h4>
                          <p style={{ fontSize: "0.84rem", color: "#475569", marginTop: "0.2rem" }}>
                            Instructor: <strong>{c.instructor_name}</strong> • Price:{" "}
                            <strong style={{ color: "#ea580c" }}>₦{Number(c.price).toLocaleString()}</strong>
                          </p>
                        </div>
                        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                          <button type="button" onClick={() => startEditingCourse(c)} className="btn-outline" style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem" }}>
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(c)}
                            style={{ padding: "0.35rem 0.7rem", borderRadius: "6px", border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c", fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: STUDENT ENROLLMENTS & ACCESS */}
        {activeTab === "access" && (
          <div className="two-col">
            <form
              onSubmit={handleGrantStudentAccess}
              className="panel-card"
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              <h3>🔑 Unlock Paid Course for a Student</h3>
              <p style={{ fontSize: "0.86rem", color: "#64748b" }}>
                When a student pays via bank transfer or installment, select their account and course to unlock access on their Student Portal.
              </p>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Select Student *</label>
                <select
                  required
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value="">-- Choose Registered Student --</option>
                  {overview.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.full_name} ({u.email}) [{u.role}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Select Course to Unlock *</label>
                <select
                  required
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                >
                  <option value="">-- Choose Course --</option>
                  {allCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} (₦{Number(c.price).toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Payment Receipt / Reference Note</label>
                <input
                  type="text"
                  value={grantNote}
                  onChange={(e) => setGrantNote(e.target.value)}
                  placeholder="e.g., GTBank Transfer Confirmed #8821"
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ padding: "0.75rem" }}>
                ✓ Grant Instant Course Access
              </button>
            </form>

            <div className="panel-card">
              <div className="admin-toolbar">
                <h3 style={{ margin: 0 }}>Active Course Access ({filteredEnrollmentsList.length})</h3>
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder="Search student, course, or ref..."
                  value={enrollmentSearch}
                  onChange={(e) => setEnrollmentSearch(e.target.value)}
                />
              </div>

              {filteredEnrollmentsList.length === 0 ? (
                <p style={{ color: "#64748b" }}>
                  No matching student enrollments found.
                </p>
              ) : (
                <div className="table-responsive">
                  <table style={{ fontSize: "0.88rem" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                        <th style={{ padding: "0.7rem" }}>Student</th>
                        <th style={{ padding: "0.7rem" }}>Unlocked Course</th>
                        <th style={{ padding: "0.7rem" }}>Reference</th>
                        <th style={{ padding: "0.7rem" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEnrollmentsList.map((enr) => (
                        <tr key={enr.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "0.7rem", fontWeight: 600 }}>
                            {enr.student_name || `User #${enr.user_id}`}
                            {enr.student_email ? (
                              <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 400 }}>{enr.student_email}</div>
                            ) : null}
                          </td>
                          <td style={{ padding: "0.7rem" }}>{enr.course_title || `Course #${enr.course_id}`}</td>
                          <td style={{ padding: "0.7rem", color: "#16a34a", fontWeight: 600 }}>{enr.payment_reference || "VERIFIED"}</td>
                          <td style={{ padding: "0.7rem" }}>
                            <button
                              type="button"
                              onClick={() => handleRevokeAccess(enr)}
                              style={{ padding: "0.32rem 0.65rem", borderRadius: "6px", border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}
                            >
                              Revoke
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SUB-ADMINS & USER DIRECTORY */}
        {activeTab === "users" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>TOTAL ACCOUNTS</div>
                <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#0a2540" }}>{overview.users.length}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>STUDENTS</div>
                <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#16a34a" }}>{studentUsers.length}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>INSTRUCTORS</div>
                <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#3b1d6e" }}>{instructorCount}</div>
              </div>
              <div className="kpi-card">
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>ADMINS &amp; SUB-ADMINS</div>
                <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#d97706" }}>{adminTeamCount}</div>
              </div>
            </div>

            <form onSubmit={handleCreateSubAdmin} className="panel-card">
              <div style={{ marginBottom: "1rem" }}>
                <span className="course-badge">ADMIN TEAM &amp; DELEGATION</span>
                <h3 style={{ marginTop: "0.35rem", color: "#0a2540" }}>
                  🛡️ Add New Sub-Admin (Customer Support, Operations Manager, Finance)
                </h3>
                <p style={{ fontSize: "0.86rem", color: "#64748b" }}>
                  Create dedicated admin team accounts so staff can sign in at <strong>/admin-login</strong> to help manage students, courses, and support tickets.
                </p>
              </div>

              <div className="form-grid">
                <div>
                  <label style={{ display: "block", fontWeight: 600, fontSize: "0.85rem", marginBottom: "0.3rem" }}>Staff Full Name *</label>
                  <input
                    type="text"
                    required
                    value={subAdminName}
                    onChange={(e) => setSubAdminName(e.target.value)}
                    placeholder="e.g., Chidinma Okafor"
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, fontSize: "0.85rem", marginBottom: "0.3rem" }}>Work Email *</label>
                  <input
                    type="email"
                    required
                    value={subAdminEmail}
                    onChange={(e) => setSubAdminEmail(e.target.value)}
                    placeholder="support@skillshub.ng"
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, fontSize: "0.85rem", marginBottom: "0.3rem" }}>Department / Sub-Admin Role *</label>
                  <select
                    value={subAdminRoleTitle}
                    onChange={(e) => setSubAdminRoleTitle(e.target.value)}
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="Customer Support Lead">Customer Support Lead</option>
                    <option value="Operations Manager">Operations Manager</option>
                    <option value="Course & Curriculum Manager">Course &amp; Curriculum Manager</option>
                    <option value="Finance & Admissions Officer">Finance &amp; Admissions Officer</option>
                    <option value="Quality Assurance & Compliance">Quality Assurance &amp; Compliance</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontWeight: 600, fontSize: "0.85rem", marginBottom: "0.3rem" }}>Temporary Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={subAdminPassword}
                    onChange={(e) => setSubAdminPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  />
                </div>

                <button type="submit" disabled={creatingSubAdmin} className="btn-primary" style={{ padding: "0.68rem 1rem" }}>
                  {creatingSubAdmin ? "Adding..." : "+ Create Sub-Admin"}
                </button>
              </div>
            </form>

            <div className="panel-card">
              <div className="admin-toolbar">
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder="Search by name, email, or staff role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="filter-bar">
                  {["all", "admin", "instructor", "student"].map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={roleFilter === r ? "filter-btn active" : "filter-btn"}
                      onClick={() => setRoleFilter(r)}
                    >
                      {r === "admin" ? "ADMINS & STAFF" : r.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="table-responsive">
                <table style={{ fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                      <th style={{ padding: "0.75rem" }}>Full Name</th>
                      <th style={{ padding: "0.75rem" }}>Email Address</th>
                      <th style={{ padding: "0.75rem" }}>Designation / Department</th>
                      <th style={{ padding: "0.75rem" }}>System Role</th>
                      <th style={{ padding: "0.75rem" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "0.8rem", fontWeight: 600 }}>{u.full_name}</td>
                        <td style={{ padding: "0.8rem", color: "#475569" }}>{u.email}</td>
                        <td style={{ padding: "0.8rem" }}>
                          {u.role === "admin" ? (
                            <span className="course-badge" style={{ background: "#fef3c7", color: "#92400e", marginBottom: 0 }}>
                              {u.sub_role || "Super Admin"}
                            </span>
                          ) : (
                            <span style={{ color: "#64748b", fontSize: "0.83rem" }}>
                              {u.role === "instructor" ? "Course Faculty" : "Enrolled Learner"}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: "0.8rem" }}>
                          <select
                            value={u.role}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value, e.target.value === "admin" ? "Sub-Admin" : null)
                            }
                            style={{ padding: "0.4rem 0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontWeight: 600 }}
                          >
                            <option value="student">Student</option>
                            <option value="instructor">Instructor</option>
                            <option value="admin">Admin / Sub-Admin</option>
                          </select>
                        </td>
                        <td style={{ padding: "0.8rem" }}>
                          {u.email !== savedAdmin.email ? (
                            <button
                              type="button"
                              onClick={() => handleRemoveUser(u)}
                              style={{ padding: "0.4rem 0.75rem", borderRadius: "6px", border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c", fontWeight: 600, cursor: "pointer" }}
                            >
                              Remove
                            </button>
                          ) : (
                            <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Current Session</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SUPPORT DESK */}
        {activeTab === "support" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="panel-card" style={{ padding: "1rem 1.25rem" }}>
              <div className="admin-toolbar" style={{ marginBottom: 0 }}>
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder="Search tickets by sender, email, or subject..."
                  value={ticketSearch}
                  onChange={(e) => setTicketSearch(e.target.value)}
                />
                <div className="filter-bar">
                  {["all", "open", "resolved"].map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={ticketFilter === f ? "filter-btn active" : "filter-btn"}
                      onClick={() => setTicketFilter(f)}
                    >
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredTickets.length === 0 ? (
              <div className="panel-card">
                <p style={{ color: "#64748b", margin: 0 }}>
                  {overview.messages.length === 0 ? "Support inbox is completely clear." : "No tickets matched your filter."}
                </p>
              </div>
            ) : (
              filteredTickets.map((m) => {
                const isResolved = resolvedTicketIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="panel-card"
                    style={{
                      border: isResolved ? "1px solid #86efac" : "1px solid #e2e8f0",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: "1rem"
                    }}
                  >
                    <div style={{ flex: "1 1 260px", minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
                        <span className="course-badge" style={isResolved ? { background: "#dcfce7", color: "#166534", marginBottom: 0 } : { marginBottom: 0 }}>
                          {isResolved ? "✓ RESOLVED" : "OPEN TICKET"}
                        </span>
                        <strong style={{ color: "#0a2540" }}>{m.subject || "Learner Support Request"}</strong>
                      </div>
                      <p style={{ fontSize: "0.84rem", color: "#64748b", marginBottom: "0.5rem" }}>
                        From: <strong>{m.full_name || m.name || "Visitor"}</strong> ({m.email})
                      </p>
                      <p style={{ fontSize: "0.92rem", color: "#334155", lineHeight: 1.55 }}>{m.message}</p>
                    </div>

                    <div className="card-actions" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => handleToggleResolveTicket(m.id)}
                        className="btn-outline"
                        style={{ padding: "0.45rem 0.85rem", fontSize: "0.82rem" }}
                      >
                        {isResolved ? "Reopen Ticket" : "✓ Mark Resolved"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(m.id)}
                        style={{
                          padding: "0.45rem 0.85rem",
                          borderRadius: "8px",
                          border: "1px solid #fca5a5",
                          background: "#fef2f2",
                          color: "#b91c1c",
                          fontWeight: 600,
                          fontSize: "0.82rem",
                          cursor: "pointer"
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
