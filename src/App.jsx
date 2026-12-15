app.jsx - import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import About from "./pages/About";
import Courses from "./pages/Courses";
import CourseDetails from "./pages/CourseDetails";
import Contact from "./pages/Contact";
import { Login, Register, AdminLogin } from "./pages/Auth";
import { StudentDashboard, InstructorDashboard, AdminDashboard } from "./pages/Dashboards";
import { CheckoutPage, CoursePlayer } from "./pages/CheckoutAndPlayer";

function AppLayout() {
  const location = useLocation();
  const path = location.pathname;

  // Hide public marketing Navbar inside private portals & course player
  const isPortalRoute =
    path.startsWith("/admin-dashboard") ||
    path.startsWith("/admin-login") ||
    path.startsWith("/student-dashboard") ||
    path.startsWith("/instructor-dashboard") ||
    path.startsWith("/learn/");

  // Show Footer ONLY on public marketing & catalog pages
  const showFooter =
    path === "/" ||
    path === "/about" ||
    path === "/courses" ||
    path.startsWith("/course/");

  return (
    <>
      {!isPortalRoute && <Navbar />}
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/course/:id" element={<CourseDetails />} />
        <Route path="/contact" element={<Contact />} />

        {/* Authentication Portals */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Checkout & Protected Video Player */}
        <Route path="/checkout/:id" element={<CheckoutPage />} />
        <Route path="/learn/:courseId" element={<CoursePlayer />} />

        {/* Role-Based Private Dashboards */}
        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructor-dashboard"
          element={
            <ProtectedRoute allowedRoles={["instructor"]}>
              <InstructorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Home />} />
      </Routes>
      {showFooter && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}  