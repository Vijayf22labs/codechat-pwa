import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import SchedulePopUp from "./pages/SchedulePage";
import MessagesPage from "./pages/MessagesPage";
import ReschedulePopUp from "./pages/ReschedulePage";
import ErrorPage from "./pages/ErrorPage";
import "./App.css";
import ErrorBoundary from "./components/ErrorBoundary";
import IosLoginPage from "./pages/IosLoginPage";
import LabelsPage from "./pages/LabelsPage";
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <>
      <Toaster position="top-center" />
      <ErrorBoundary>
        <Router>
          <Routes>
            <Route path="/" element={<MessagesPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/schedule" element={<SchedulePopUp />} />
            <Route path="/reschedule" element={<ReschedulePopUp />} />
            <Route path="/error" element={<ErrorPage />} />
            <Route path="/otp" element={<IosLoginPage />} />
            <Route path="/labels" element={<LabelsPage />} />
          </Routes>
        </Router>
      </ErrorBoundary>
    </>
  );
}

export default App;
