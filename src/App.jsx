import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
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

  // Hide public Navbar on the dedicated Admin Portal (and Admin Login)
  const isAdminRoute = path.startsWith("/admin-dashboard") || path.startsWith("/admin-login");

  // Show Footer ONLY on public informational/catalog pages (Home, About, Courses, Course Details)
  // Hidden on Support (/contact), Login/Register, Player, and all Dashboards
  const showFooter =
    path === "/" ||
    path === "/about" ||
    path === "/courses" ||
    path.startsWith("/course/");

  return (
    <>
      {!isAdminRoute && <Navbar />}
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