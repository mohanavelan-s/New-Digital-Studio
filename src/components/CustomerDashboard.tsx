import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { 
  FileCheck, Clock, Download, UploadCloud, AlertCircle, 
  Trash2, User, Phone, Mail, FolderHeart, Calendar, CheckSquare, RefreshCcw,
  MessageSquare, HelpCircle, X
} from "lucide-react";
import { motion } from "motion/react";
import { jsPDF } from "jspdf";
import { Booking, UserProfile } from "../types";

interface CustomerDashboardProps {
  bookings: Booking[];
  onUploadDoc: (bookingId: string, doc: { name: string; size: string; type: string; url?: string }) => void;
  onDeleteDoc?: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onRefresh: () => void;
  language: "en" | "ta";
  currentUser: UserProfile;
}

export default function CustomerDashboard({ bookings, onUploadDoc, onDeleteDoc, onCancelBooking, onRefresh, language, currentUser }: CustomerDashboardProps) {
  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);
  const [dragOverBookingId, setDragOverBookingId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploadError, setUploadError] = useState<{ bookingId: string; message: string } | null>(null);

  const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB Limit

  // Status Badge Helper
  const getStatusBadge = (status: Booking["status"]) => {
    switch (status) {
      case "Pending":
        return <span className="bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/30 text-[10px] px-2.5 py-0.5 rounded-full font-medium">Pending Review</span>;
      case "Received":
        return <span className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-900/30 text-[10px] px-2.5 py-0.5 rounded-full font-medium">Received by Admin</span>;
      case "Working":
        return <span className="bg-cyan-50 dark:bg-cyan-950/20 text-cyan-700 dark:text-cyan-400 border border-cyan-200/50 dark:border-cyan-900/30 text-[10px] px-2.5 py-0.5 rounded-full font-medium">Working / Processing</span>;
      case "Documents Required":
        return <span className="bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-200/50 dark:border-red-900/30 text-[10px] px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> Documents Required</span>;
      case "In Progress":
        return <span className="bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/30 text-[10px] px-2.5 py-0.5 rounded-full font-medium">In Progress</span>;
      case "Submitted":
        return <span className="bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400 border border-purple-200/50 dark:border-purple-900/30 text-[10px] px-2.5 py-0.5 rounded-full font-medium">Submitted to Gov</span>;
      case "Completed":
        return <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/30 text-[10px] px-2.5 py-0.5 rounded-full font-medium">Completed</span>;
      case "Cancelled":
        return <span className="bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 text-[10px] px-2.5 py-0.5 rounded-full font-medium">Cancelled</span>;
    }
  };

  // Mock document upload emulation with loading state progress percentage
  const handleFileDrop = (e: DragEvent<HTMLDivElement>, bookingId: string) => {
    e.preventDefault();
    setDragOverBookingId(null);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      simulateUpload(files[0], bookingId);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>, bookingId: string) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      simulateUpload(files[0], bookingId);
    }
    // Reset file input value so selecting the same file triggers onChange
    e.target.value = "";
  };

  const simulateUpload = (file: File, bookingId: string) => {
    setUploadError(null);

    // Validate file extension
    const ext = file.name.split('.').pop()?.toLowerCase() || "";
    const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "zip"];

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setUploadError({
        bookingId,
        message: `File type ".${ext || "unknown"}" is not supported. Please upload a PDF, JPG, JPEG, PNG, or ZIP file.`
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setUploadError({
        bookingId,
        message: `File "${file.name}" is ${sizeMb}MB. Maximum allowed size is 20MB.`
      });
      return;
    }

    setActiveUploadId(bookingId);
    setUploadedFileName(file.name);
    setUploadProgress(10);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      let currentProgress = 10;
      const interval = setInterval(() => {
        currentProgress += 20;
        if (currentProgress >= 100) {
          setUploadProgress(100);
          clearInterval(interval);
          setTimeout(() => {
            onUploadDoc(bookingId, {
              name: file.name,
              size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
              type: file.type.includes("pdf") ? "PDF" : ext === "zip" ? "ZIP" : "IMAGE",
              url: dataUrl
            });
            setUploadProgress(null);
            setActiveUploadId(null);
            setUploadedFileName("");
          }, 400);
        } else {
          setUploadProgress(currentProgress);
        }
      }, 120);
    };
    reader.onerror = () => {
      setUploadError({
        bookingId,
        message: `Failed to read file "${file.name}". Please try again.`
      });
      setActiveUploadId(null);
      setUploadProgress(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadInvoice = (booking: Booking) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Top decorative brand colored line
    doc.setFillColor(0, 113, 227);
    doc.rect(0, 0, 210, 5, "F");

    // Header Studio Information (Left-aligned)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(29, 29, 31);
    doc.text("NEW DIGITAL PHOTOS & STUDIO", 20, 24);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(110, 110, 115);
    doc.text("No 1, Naval Building, Oill Mill Bus Stop, Thanjavur Rd, Malayappa Nagar, Tiruchirappalli - 620010", 20, 29);
    doc.text("Phone: +91 97877 29211  |  Email: newdigitalphotos@gmail.com", 20, 34);

    // Document Title (Right-aligned)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(0, 113, 227);
    doc.text("OFFICIAL INVOICE", 190, 24, { align: "right" });

    // Header Divider
    doc.setDrawColor(220, 220, 225);
    doc.setLineWidth(0.4);
    doc.line(20, 40, 190, 40);

    // Meta Grid Infobox (2-Column system)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(70, 70, 75);
    doc.text("BILL TO (CUSTOMER):", 20, 48);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(29, 29, 31);
    doc.text(`Name: ${booking.customerName}`, 20, 54);
    doc.text(`Contact: ${booking.phone}`, 20, 59);
    doc.text(`Email: ${booking.email}`, 20, 64);

    // Booking & Delivery Data (Column 2)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(70, 70, 75);
    doc.text("INVOICE LOGISTICS:", 115, 48);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Invoice Receipt ID: ${booking.invoiceNo || booking.id}`, 115, 54);
    doc.text(`Appointment Date: ${booking.date}`, 115, 59);
    doc.text(`Requested Delivered Date: ${booking.date}`, 115, 64);

    // Middle Divider
    doc.setDrawColor(230, 230, 235);
    doc.line(20, 72, 190, 72);

    // Invoice Line Item Table Header
    doc.setFillColor(245, 247, 250);
    doc.rect(20, 78, 170, 8, "F");

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(70, 80, 95);
    doc.text("SERVICE CATEGORY & NAME", 24, 83);
    doc.text("CUSTOMISED SPECIFIC INSTRUCTIONS", 85, 83);
    doc.text("AMOUNT (INR)", 185, 83, { align: "right" });

    // Table Data Line
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(29, 29, 31);
    doc.text(booking.serviceName, 24, 94);

    // Split & draw customised instructions to wrap safely
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 105);
    const instructionStr = booking.customisedInstructions || booking.customInstructions || "No custom instructions specified by customer.";
    const wrapInstructions = doc.splitTextToSize(instructionStr, 90);
    doc.text(wrapInstructions, 85, 94);

    // Draw Price
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(29, 29, 31);
    const costText = booking.amount === 0 ? "Free Advisory" : `INR ${booking.amount}.00`;
    doc.text(costText, 185, 94, { align: "right" });

    // Line below item
    doc.setDrawColor(240, 240, 245);
    doc.line(20, 112, 190, 112);

    // Calculations Box (Right Alignments)
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(110, 110, 115);
    doc.text("Subtotal Standard Charge:", 145, 119, { align: "right" });
    doc.text(booking.amount === 0 ? "INR 0.00" : `INR ${(booking.amount * 1.0).toFixed(2)}`, 185, 119, { align: "right" });

    doc.text("Surcharge (composition scheme/processing fee):", 145, 124, { align: "right" });
    doc.text("INR 0.00", 185, 124, { align: "right" });

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(29, 29, 31);
    doc.text("Total Paid (INR):", 145, 131, { align: "right" });
    doc.text(booking.amount === 0 ? "INR 0.00" : `INR ${booking.amount}.00`, 185, 131, { align: "right" });

    // Final signature and Dry seal and terms
    doc.setDrawColor(230, 230, 235);
    doc.line(20, 142, 190, 142);

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(110, 110, 115);
    doc.text("TERMS & REGULATORY DISCLOSURE", 20, 150);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(140, 140, 145);
    doc.text("1. This is a computer-generated receipt from New Digital Photos & Studio.", 20, 155);
    doc.text("2. Handcrafted custom photo frame products have an express turnaround delivery commitment.", 20, 159);
    doc.text("3. High fidelity digital photo files are stored securely in studio registers for future safety.", 20, 163);

    // Certified seal stamp shape
    doc.setDrawColor(0, 113, 227);
    doc.setLineWidth(0.5);
    doc.circle(165, 161, 11);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(5);
    doc.setTextColor(0, 113, 227);
    doc.text("NEW DIGITAL PHOTOS", 165, 159, { align: "center" });
    doc.text("* OFFICIAL SEAL *", 165, 162, { align: "center" });
    doc.text("TRICHY POST OFFICE", 165, 165, { align: "center" });

    // Download PDF triggers
    doc.save(`Invoice_${booking.invoiceNo || booking.id}_NewDigitalPhotos.pdf`);
  };

  return (
    <div className="space-y-8 font-sans" id="customer-profile-dashboard">
      {/* Upper Welcomer Grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#161617] p-6 rounded-3xl border border-gray-200 dark:border-neutral-800 shadow-sm transition-all">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#0071E3] text-white flex items-center justify-center font-display font-medium text-base shadow-sm uppercase">
            {currentUser.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
          </div>
          <div>
            <h3 className="font-display font-medium text-lg text-neutral-900 dark:text-white leading-tight">
              {language === "ta" ? `வணக்கம், ${currentUser.name}!` : `Welcome back, ${currentUser.name}`}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {language === "ta" ? "உங்கள் ஆவணங்கள் மற்றும் சந்திப்புகளை இங்கே நிர்வகிக்கவும்." : "Track active applications, view scheduled visits, and manage document submissions."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button 
            onClick={onRefresh}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-gray-200 dark:border-neutral-700 hover:border-[#0071E3] dark:hover:border-[#2997FF] hover:text-[#0071E3] dark:hover:text-[#2997FF] text-[11px] font-medium transition-all bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <span className="text-[10px] font-mono bg-neutral-100 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 px-3 py-1.5 rounded-lg text-neutral-700 dark:text-neutral-300">
            {language === "ta" ? "வாடிக்கையாளர் எண்" : "Customer ID"}: <strong className="text-[#0071E3] dark:text-[#2997FF]">{currentUser.id ? currentUser.id.replace("U-", "ND-") : "ND-1192"}</strong>
          </span>
        </div>
      </div>

      {/* Booking List Container */}
      <div className="space-y-4">
        <h4 className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider flex items-center gap-1.5">
          <FolderHeart className="w-4 h-4 text-neutral-400 dark:text-neutral-550" />
          {language === "ta" ? "முன்பதிவு நிலை கண்காணிப்பு" : "Your Active Applications & Scheduled Appointments"}
        </h4>

        {bookings.length === 0 ? (
          <div className="border border-dashed border-neutral-200 dark:border-neutral-800 rounded-3xl p-12 text-center space-y-3 bg-neutral-50/50 dark:bg-[#161617]/30">
            <AlertCircle className="w-8 h-8 text-neutral-400 dark:text-neutral-550 mx-auto" />
            <p className="text-xs text-neutral-500 dark:text-neutral-400">You do not have any active appointments or applications.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {bookings.map((booking) => (
              <div 
                key={booking.id}
                className="bg-white dark:bg-[#161617] border border-gray-200 dark:border-neutral-800 rounded-3xl p-6 shadow-sm hover:shadow-md dark:hover:shadow-neutral-900 transition-all flex flex-col md:flex-row md:items-start justify-between gap-6"
              >
                {/* Details Pillar */}
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-mono font-semibold text-neutral-400 dark:text-neutral-550">
                      {booking.id}
                    </span>
                    {getStatusBadge(booking.status)}
                    <span className="text-[10px] text-neutral-400 dark:text-neutral-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Booked {new Date(booking.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <h5 className="font-display font-medium text-base text-neutral-900 dark:text-white leading-tight">
                      {booking.serviceName}
                    </h5>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-neutral-600 dark:text-neutral-350">
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-neutral-400 dark:text-neutral-550" />
                        Slot: {booking.date} | {booking.timeSlot}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <CheckSquare className="w-4 h-4 text-neutral-400 dark:text-neutral-550" />
                        Charge: {booking.amount === 0 ? "Free Advisory" : `₹${booking.amount}`}
                      </p>
                    </div>
                  </div>

                  {/* Documents Section */}
                  <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                    <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      {language === "ta" ? "சமர்ப்பிக்கப்பட்ட ஆவணங்கள்" : "Identity & Updated Documents"}
                    </p>
                    {booking.documentsUploaded.length === 0 ? (
                      <p className="text-[11px] text-neutral-400 dark:text-neutral-500 italic">No files submitted yet.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {booking.documentsUploaded.map((file, i) => (
                          <div 
                            key={i} 
                            className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 px-3 py-1.5 rounded-xl flex items-center gap-2 text-[10px] text-neutral-700 dark:text-neutral-200 shadow-2xs"
                          >
                            <FileCheck className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
                            <span className="font-medium">{file.name}</span>
                            <span className="text-neutral-400 dark:text-neutral-500 font-mono">({file.size})</span>
                            {file.url && (
                              <button
                                type="button"
                                onClick={() => {
                                  const a = document.createElement("a");
                                  a.href = file.url!;
                                  a.download = file.name;
                                  document.body.appendChild(a);
                                  a.click();
                                  document.body.removeChild(a);
                                }}
                                className="text-neutral-400 hover:text-[#0071E3] dark:hover:text-[#2997FF] p-0.5 rounded transition-colors cursor-pointer ml-1"
                                title="Download uploaded file"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {onDeleteDoc && (
                              <button
                                type="button"
                                onClick={() => onDeleteDoc(booking.id)}
                                className="text-neutral-400 hover:text-red-500 dark:hover:text-red-400 p-0.5 rounded transition-colors cursor-pointer ml-1"
                                title="Delete uploaded file"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ADMIN COORDINATION FEEDBACKS */}
                  {(booking.adminMessage || booking.requiredAdditionalInfo) && (
                    <div className="space-y-2.5 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                      {booking.adminMessage && (
                        <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-3.5 flex items-start gap-2.5">
                          <MessageSquare className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-mono text-blue-600 dark:text-blue-400 uppercase tracking-wider font-bold block">
                              Message from Operator
                            </span>
                            <p className="text-[11px] text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed">
                              {booking.adminMessage}
                            </p>
                          </div>
                        </div>
                      )}

                      {booking.requiredAdditionalInfo && (
                        <div className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-2xl p-3.5 flex items-start gap-2.5">
                          <HelpCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-mono text-amber-600 dark:text-amber-400 uppercase tracking-wider font-bold block">
                              Additional Information/Documents Requested:
                            </span>
                            <p className="text-[11px] text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed">
                              {booking.requiredAdditionalInfo}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Uploder / Actions Right Panel */}
                <div className="flex flex-col gap-3 min-w-[200px] shrink-0">
                  {/* Highlight box if action required */}
                  {(booking.status === "Documents Required" || booking.requiredAdditionalInfo) && (
                    <div className="bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 text-[10px] p-3 rounded-2xl border border-red-100 dark:border-red-900/30 animate-pulse">
                      {booking.requiredAdditionalInfo 
                        ? `${language === 'ta' ? 'கூடுதல் ஆவணங்கள் தேவைப்படுகின்றன! தயவுசெய்து கீழே சமர்ப்பிக்கவும்.' : 'Action required! Look at requested additional information on the left and drag & submit materials below.'}`
                        : "Please upload the files outlined in check-list to avoid processing delay!"}
                    </div>
                  )}

                  {/* Upload Interactive Sandbox */}
                  {booking.status !== "Completed" && booking.status !== "Cancelled" && (
                    <div className="space-y-2">
                      <div
                        onDragOver={e => { e.preventDefault(); setDragOverBookingId(booking.id); }}
                        onDragLeave={() => setDragOverBookingId(null)}
                        onDrop={e => handleFileDrop(e, booking.id)}
                        className={`border border-dashed p-4 rounded-2xl text-center space-y-1.5 transition-all text-xs ${
                          dragOverBookingId === booking.id ? "border-[#0071E3] dark:border-[#2997FF] bg-[#0071E3]/5 dark:bg-[#2997FF]/5" : "border-gray-200 dark:border-neutral-700 bg-white dark:bg-[#1c1c1e]"
                        } ${activeUploadId === booking.id ? "opacity-75" : ""}`}
                      >
                        <UploadCloud className="w-6 h-6 text-[#0071E3] dark:text-[#2997FF] mx-auto" />
                        {activeUploadId === booking.id && uploadProgress !== null ? (
                          <div className="space-y-1.5">
                            <p className="text-[10px] font-mono text-neutral-600 dark:text-neutral-300 truncate">{uploadedFileName}</p>
                            <div className="w-full bg-neutral-200 dark:bg-neutral-800 h-1 rounded-full overflow-hidden">
                              <div className="h-full bg-[#0071E3] dark:bg-[#2997FF] transition-all" style={{ width: `${uploadProgress}%` }} />
                            </div>
                            <div className="flex items-center justify-between text-[9px] text-neutral-400 dark:text-neutral-500 font-mono">
                              <span>Uploading {uploadProgress}%</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveUploadId(null);
                                  setUploadProgress(null);
                                  setUploadedFileName("");
                                }}
                                className="text-red-500 hover:underline cursor-pointer font-sans"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-neutral-600 dark:text-neutral-400">
                            <label
                              htmlFor={`file-input-${booking.id}`}
                              className="font-semibold text-[#0071E3] dark:text-[#2997FF] hover:text-[#0077ED] dark:hover:text-[#117CDE] hover:underline cursor-pointer inline-block"
                            >
                              Drag & Drop
                            </label>{" "}
                            or browse to upload files
                            <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1 font-mono">
                              Supported: PDF, JPG, PNG, ZIP (Max 20MB)
                            </p>
                            <input
                              type="file"
                              id={`file-input-${booking.id}`}
                              accept=".pdf,.png,.jpg,.jpeg,.zip,application/zip,application/x-zip-compressed"
                              className="hidden"
                              onChange={e => handleFileSelect(e, booking.id)}
                            />
                          </div>
                        )}
                      </div>

                      {uploadError && uploadError.bookingId === booking.id && (
                        <div className="bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-200/60 dark:border-red-900/40 p-2.5 rounded-xl text-[10px] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                            <span>{uploadError.message}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setUploadError(null)}
                            className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 font-bold px-1 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Operational Controls */}
                  <div className="flex flex-col gap-2 pt-2">
                    {booking.status === "Submitted" || booking.status === "Completed" ? (
                      <button
                        onClick={() => handleDownloadInvoice(booking)}
                        className="w-full bg-[#0071E3] dark:bg-[#1483EC] text-white hover:bg-[#0077ED] dark:hover:bg-[#208DF5] rounded-xl py-2 px-3 text-xs font-medium flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {language === "ta" ? "விலைப்பட்டியலை பதிவிறக்கு" : "Download Invoice Receipt"}
                      </button>
                    ) : (
                      <div className="w-full bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-150 dark:border-neutral-700/60 rounded-xl p-2.5 text-[10px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5 leading-tight">
                        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Invoice receipt will be generated when admin updates booking status to "Submitted".</span>
                      </div>
                    )}
                    
                    {booking.status !== "Completed" && booking.status !== "Cancelled" && (
                      <button
                        onClick={() => onCancelBooking(booking.id)}
                        className="w-full text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl py-2 px-3 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Cancel Appointment
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Profile Sidebar Meta */}
      <div className="bg-neutral-50/30 dark:bg-[#161617]/50 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs transition-all">
        <div className="space-y-1">
          <span className="text-neutral-400 dark:text-neutral-500 block">Personal Profile</span>
          <p className="font-medium text-neutral-900 dark:text-white flex items-center gap-1.5 font-sans">
            <User className="w-4 h-4 text-neutral-400 dark:text-neutral-500" />
            {currentUser.name}
          </p>
        </div>
        <div className="space-y-1">
          <span className="text-neutral-400 dark:text-neutral-500 block">Digital Phone</span>
          <p className="font-medium text-neutral-900 dark:text-white flex items-center gap-1.5 font-sans">
            <Phone className="w-4 h-4 text-neutral-400 dark:text-neutral-500" />
            {currentUser.phone}
          </p>
        </div>
        <div className="space-y-1">
          <span className="text-neutral-400 dark:text-neutral-500 block">Contact Email</span>
          <p className="font-medium text-neutral-900 dark:text-white flex items-center gap-1.5 font-sans truncate">
            <Mail className="w-4 h-4 text-neutral-400 dark:text-neutral-500" />
            {currentUser.email}
          </p>
        </div>
      </div>
    </div>
  );
}
