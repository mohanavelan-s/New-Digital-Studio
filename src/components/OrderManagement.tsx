import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Filter, Plus, Package, Clock, User, Phone, Mail, Paperclip, 
  CheckCircle2, AlertCircle, FileText, Download, ChevronRight, X, ArrowDown,
  Archive, RefreshCw, Send, Sparkles, Upload
} from "lucide-react";
import { Order, OrderSource, OrderStatus, OrderAttachment, OrderTimelineEntry } from "../types";

interface OrderManagementProps {
  language: "en" | "ta";
}

const STAGE_ORDER: OrderStatus[] = [
  "ENQUIRY_RECEIVED",
  "FILES_VERIFIED",
  "WAITING_CONFIRMATION",
  "PRINTING",
  "READY_FOR_PICKUP",
  "DELIVERED"
];

export function OrderManagement({ language }: OrderManagementProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sourceFilter, setSourceFilter] = useState<string>("ALL");

  // Active modal order for details
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Status change confirmation state
  const [pendingStatusChange, setPendingStatusChange] = useState<OrderStatus | null>(null);
  const [statusNoteInput, setStatusNoteInput] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // New manual order creation state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerEmail, setNewCustomerEmail] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [newSource, setNewSource] = useState<OrderSource>("WALK_IN");
  const [newNotes, setNewNotes] = useState("");
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  // Editing notes state
  const [editNotes, setEditNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  // Attachment uploading state inside detail modal
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, sourceFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.append("status", statusFilter);
      if (sourceFilter !== "ALL") params.append("source", sourceFilter);
      if (searchQuery.trim()) params.append("q", searchQuery.trim());

      const token = localStorage.getItem("ndp_auth_token");
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/orders?${params.toString()}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (error) {
      console.error("Failed to load orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleOpenDetails = (order: Order) => {
    setSelectedOrder(order);
    setEditNotes(order.notes || "");
    setPendingStatusChange(null);
  };

  const handleConfirmStatusChange = async () => {
    if (!selectedOrder || !pendingStatusChange) return;

    setIsUpdatingStatus(true);
    try {
      const token = localStorage.getItem("ndp_auth_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          status: pendingStatusChange,
          note: statusNoteInput.trim() || undefined
        })
      });

      if (res.ok) {
        const data = await res.json();
        const updated = data.order;
        
        // Update local list
        setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
        setSelectedOrder(updated);
        setPendingStatusChange(null);
        setStatusNoteInput("");
      }
    } catch (e) {
      console.error("Failed to update status:", e);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedOrder) return;
    setIsSavingNotes(true);
    try {
      const token = localStorage.getItem("ndp_auth_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/orders/${selectedOrder.id}/notes`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ notes: editNotes })
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedOrder(data.order);
        setOrders(prev => prev.map(o => o.id === data.order.id ? data.order : o));
      }
    } catch (e) {
      console.error("Failed to save notes:", e);
    } finally {
      setIsSavingNotes(false);
    }
  };

  const handleUploadNewAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedOrder) return;

    setIsUploadingAttachment(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      try {
        const token = localStorage.getItem("ndp_auth_token");
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`/api/orders/${selectedOrder.id}/attachments`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: file.name,
            size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            type: file.type.includes("pdf") ? "PDF" : file.name.endsWith(".zip") ? "ZIP" : "IMAGE",
            url: dataUrl
          })
        });

        if (res.ok) {
          const data = await res.json();
          setSelectedOrder(data.order);
          setOrders(prev => prev.map(o => o.id === data.order.id ? data.order : o));
        }
      } catch (err) {
        console.error("Failed to add attachment:", err);
      } finally {
        setIsUploadingAttachment(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim()) return;

    setIsCreatingOrder(true);
    try {
      const token = localStorage.getItem("ndp_auth_token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers,
        body: JSON.stringify({
          customerName: newCustomerName,
          customerEmail: newCustomerEmail,
          customerPhone: newCustomerPhone,
          source: newSource,
          notes: newNotes,
          status: "ENQUIRY_RECEIVED"
        })
      });

      if (res.ok) {
        const data = await res.json();
        setOrders(prev => [data.order, ...prev]);
        setShowCreateModal(false);
        setNewCustomerName("");
        setNewCustomerEmail("");
        setNewCustomerPhone("");
        setNewNotes("");
        // Open details
        setSelectedOrder(data.order);
        setEditNotes(data.order.notes || "");
      }
    } catch (err) {
      console.error("Order creation failed:", err);
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const getSourceBadge = (source: OrderSource) => {
    switch (source) {
      case "EMAIL":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-semibold border border-purple-500/20"><Mail className="w-3 h-3" /> EMAIL</span>;
      case "WEBSITE":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-semibold border border-blue-500/20"><Sparkles className="w-3 h-3" /> WEBSITE</span>;
      case "WALK_IN":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-semibold border border-amber-500/20"><User className="w-3 h-3" /> WALK-IN</span>;
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "ENQUIRY_RECEIVED":
        return <span className="px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 text-[10px] font-bold border border-sky-500/20">Enquiry Received</span>;
      case "FILES_VERIFIED":
        return <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold border border-indigo-500/20">Files Verified</span>;
      case "WAITING_CONFIRMATION":
        return <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold border border-amber-500/20">Waiting Confirmation</span>;
      case "PRINTING":
        return <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold border border-blue-500/20">Printing</span>;
      case "READY_FOR_PICKUP":
        return <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20">Ready for Pickup</span>;
      case "DELIVERED":
        return <span className="px-2.5 py-1 rounded-full bg-green-500/20 text-green-700 dark:text-green-300 text-[10px] font-extrabold border border-green-500/30">Delivered</span>;
      case "ARCHIVED":
        return <span className="px-2.5 py-1 rounded-full bg-neutral-500/10 text-neutral-500 dark:text-neutral-400 text-[10px] font-bold border border-neutral-500/20">Archived</span>;
    }
  };

  const formatStageLabel = (st: OrderStatus) => {
    switch (st) {
      case "ENQUIRY_RECEIVED": return "Created";
      case "FILES_VERIFIED": return "Files Verified";
      case "WAITING_CONFIRMATION": return "Waiting Confirmation";
      case "PRINTING": return "Printing";
      case "READY_FOR_PICKUP": return "Ready";
      case "DELIVERED": return "Delivered";
      case "ARCHIVED": return "Archived";
    }
  };

  // Helper to find timeline timestamp
  const getStageTimestamp = (order: Order, stage: OrderStatus) => {
    if (!order.timeline) return null;
    const match = order.timeline.find((t: OrderTimelineEntry) => t.status === stage);
    return match ? match.timestamp : null;
  };

  // Filter orders by search locally if needed
  const filteredOrders = orders.filter(o => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.toLowerCase();
    return (
      o.orderId.toLowerCase().includes(term) ||
      o.customerName.toLowerCase().includes(term) ||
      o.customerEmail.toLowerCase().includes(term) ||
      o.customerPhone.toLowerCase().includes(term) ||
      (o.notes && o.notes.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6">
      {/* Module Title & Quick Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#161617] p-6 rounded-3xl border border-gray-200 dark:border-neutral-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#0071E3] dark:text-[#2997FF]" />
            <h3 className="font-display font-semibold text-xl text-neutral-900 dark:text-white">
              Order Management
            </h3>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Track client photo orders, attachments, source channels, and status timeline
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchOrders}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 transition-all cursor-pointer"
            title="Refresh Orders"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#2997FF] dark:hover:bg-[#1483EC] text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Order</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#161617] p-4 rounded-2xl border border-gray-200 dark:border-neutral-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Order ID (NDP-...), customer name, phone, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl pl-10 pr-4 py-2 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 outline-none focus:border-[#0071E3] transition-all"
          />
        </form>

        {/* Dropdown Filters */}
        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <div className="flex items-center gap-1 text-xs text-neutral-500 font-medium">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl px-2.5 py-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="ENQUIRY_RECEIVED">Enquiry Received</option>
              <option value="FILES_VERIFIED">Files Verified</option>
              <option value="WAITING_CONFIRMATION">Waiting Confirmation</option>
              <option value="PRINTING">Printing</option>
              <option value="READY_FOR_PICKUP">Ready for Pickup</option>
              <option value="DELIVERED">Delivered</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {/* Source Filter */}
          <div className="flex items-center gap-1 text-xs text-neutral-500 font-medium">
            <span>Source:</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl px-2.5 py-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 outline-none cursor-pointer"
            >
              <option value="ALL">All Sources</option>
              <option value="WEBSITE">Website</option>
              <option value="EMAIL">Email</option>
              <option value="WALK_IN">Walk-In</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table Container */}
      <div className="bg-white dark:bg-[#161617] rounded-3xl border border-gray-200 dark:border-neutral-800 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-neutral-400">
            <div className="w-6 h-6 border-2 border-[#0071E3] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span>Loading orders dataset...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Package className="w-8 h-8 text-neutral-300 dark:text-neutral-600 mx-auto" />
            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">No orders found</p>
            <p className="text-xs text-neutral-400">Try adjusting search query or filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 text-neutral-400 uppercase font-mono tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Order ID</th>
                  <th className="py-3.5 px-4 font-semibold">Customer</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Source</th>
                  <th className="py-3.5 px-4 font-semibold">Created Time</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Attachments</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-neutral-800/60">
                {filteredOrders.map((order) => (
                  <tr 
                    key={order.id} 
                    className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    {/* Order ID */}
                    <td className="py-3.5 px-4 font-mono font-bold text-neutral-900 dark:text-white">
                      {order.orderId}
                    </td>

                    {/* Customer Info */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-neutral-900 dark:text-white">
                        {order.customerName}
                      </div>
                      <div className="text-[10px] text-neutral-400 font-mono flex items-center gap-2 mt-0.5">
                        {order.customerPhone && <span>{order.customerPhone}</span>}
                        {order.customerEmail && <span>• {order.customerEmail}</span>}
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      {getStatusBadge(order.status)}
                    </td>

                    {/* Source Badge */}
                    <td className="py-3.5 px-4">
                      {getSourceBadge(order.source)}
                    </td>

                    {/* Created Time */}
                    <td className="py-3.5 px-4 text-neutral-500 dark:text-neutral-400 font-mono text-[11px]">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric"
                      })} • {new Date(order.createdAt).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </td>

                    {/* Attachment Count */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        <Paperclip className="w-3 h-3 text-neutral-400" />
                        {order.attachments ? order.attachments.length : 0}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenDetails(order)}
                        className="text-[#0071E3] dark:text-[#2997FF] hover:underline font-semibold flex items-center gap-1 justify-end ml-auto cursor-pointer"
                      >
                        <span>View Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ORDER DETAILS MODAL / DRAWER */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="bg-white dark:bg-[#161617] border border-gray-200 dark:border-neutral-800 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden text-xs"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-gray-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/50 dark:bg-neutral-900/50">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-lg font-bold text-neutral-900 dark:text-white">
                      {selectedOrder.orderId}
                    </span>
                    {getSourceBadge(selectedOrder.source)}
                    {getStatusBadge(selectedOrder.status)}
                  </div>
                  <p className="text-[10px] text-neutral-400 font-mono mt-1">
                    Order Registered: {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content Scrollable */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1">
                {/* Customer Contact Block */}
                <div className="bg-neutral-50 dark:bg-[#1c1c1e] p-4 rounded-2xl border border-gray-200 dark:border-neutral-800/80 space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-semibold block">
                    Customer Information
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div>
                      <span className="text-[10px] text-neutral-400 block">Name</span>
                      <p className="font-bold text-neutral-900 dark:text-white">{selectedOrder.customerName}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-400 block">Phone</span>
                      {selectedOrder.customerPhone ? (
                        <a href={`tel:${selectedOrder.customerPhone}`} className="font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {selectedOrder.customerPhone}
                        </a>
                      ) : <span className="text-neutral-400">—</span>}
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-400 block">Email</span>
                      {selectedOrder.customerEmail ? (
                        <a href={`mailto:${selectedOrder.customerEmail}`} className="font-medium text-[#0071E3] dark:text-[#2997FF] hover:underline flex items-center gap-1 truncate">
                          <Mail className="w-3 h-3" /> {selectedOrder.customerEmail}
                        </a>
                      ) : <span className="text-neutral-400">—</span>}
                    </div>
                  </div>
                </div>

                {/* TIMELINE PROGRESSION */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white uppercase font-mono tracking-wider">
                      Fulfillment Timeline
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      Current Stage: {formatStageLabel(selectedOrder.status)}
                    </span>
                  </div>

                  <div className="bg-neutral-50/70 dark:bg-[#1c1c1e] p-4 rounded-2xl border border-gray-200 dark:border-neutral-800">
                    <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-200 dark:before:bg-neutral-800">
                      {STAGE_ORDER.map((stage, idx) => {
                        const stageTs = getStageTimestamp(selectedOrder, stage);
                        const currentStageIdx = STAGE_ORDER.indexOf(selectedOrder.status);
                        const isCompleted = stageTs !== null || (currentStageIdx >= idx && selectedOrder.status !== "ARCHIVED");
                        const isCurrent = selectedOrder.status === stage;

                        return (
                          <div key={stage} className="relative flex items-start justify-between gap-3">
                            {/* Dot / Check Icon */}
                            <div className={`absolute -left-[1.375rem] top-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                              isCompleted 
                                ? "bg-emerald-500 text-white font-bold" 
                                : "bg-neutral-200 dark:bg-neutral-800 text-neutral-400"
                            }`}>
                              {isCompleted ? "✓" : idx + 1}
                            </div>

                            <div>
                              <p className={`font-semibold text-xs ${
                                isCurrent 
                                  ? "text-[#0071E3] dark:text-[#2997FF]" 
                                  : isCompleted 
                                    ? "text-neutral-900 dark:text-neutral-200" 
                                    : "text-neutral-400"
                              }`}>
                                {formatStageLabel(stage)}
                              </p>
                              {stageTs && (
                                <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                                  {new Date(stageTs).toLocaleString()}
                                </p>
                              )}
                            </div>

                            {/* Quick trigger button if not active */}
                            {selectedOrder.status !== stage && (
                              <button
                                type="button"
                                onClick={() => setPendingStatusChange(stage)}
                                className="text-[10px] text-[#0071E3] dark:text-[#2997FF] hover:underline font-mono cursor-pointer"
                              >
                                Set Stage
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* STATUS UPDATE CONTROLS */}
                <div className="bg-neutral-50 dark:bg-[#1c1c1e] p-4 rounded-2xl border border-gray-200 dark:border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                      Change Order Status
                    </span>
                    <button
                      type="button"
                      onClick={() => setPendingStatusChange("ARCHIVED")}
                      className="text-neutral-400 hover:text-amber-600 dark:hover:text-amber-400 text-[10px] flex items-center gap-1 font-mono cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" /> Archive Order
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {STAGE_ORDER.map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPendingStatusChange(st)}
                        className={`px-3 py-1.5 rounded-xl font-medium text-[11px] transition-all cursor-pointer ${
                          selectedOrder.status === st
                            ? "bg-[#0071E3] text-white font-bold shadow-xs"
                            : "bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-[#0071E3]"
                        }`}
                      >
                        {formatStageLabel(st)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* ATTACHMENTS SECTION */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white uppercase font-mono tracking-wider">
                      Order Attachments ({selectedOrder.attachments ? selectedOrder.attachments.length : 0})
                    </span>

                    <label className="text-[10px] font-semibold text-[#0071E3] dark:text-[#2997FF] hover:underline cursor-pointer flex items-center gap-1">
                      <Upload className="w-3 h-3" /> Attach File
                      <input 
                        type="file" 
                        onChange={handleUploadNewAttachment} 
                        className="hidden" 
                        disabled={isUploadingAttachment}
                      />
                    </label>
                  </div>

                  {selectedOrder.attachments && selectedOrder.attachments.length > 0 ? (
                    <div className="space-y-2">
                      {selectedOrder.attachments.map(att => (
                        <div 
                          key={att.id}
                          className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800"
                        >
                          <div className="flex items-center gap-2 overflow-hidden">
                            <FileText className="w-4 h-4 text-[#0071E3] shrink-0" />
                            <div className="truncate">
                              <p className="font-semibold text-neutral-900 dark:text-white truncate">{att.name}</p>
                              <p className="text-[10px] text-neutral-400 font-mono">
                                {att.size} • {att.type} • {new Date(att.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (att.url) {
                                const a = document.createElement("a");
                                a.href = att.url;
                                a.download = att.name;
                                document.body.appendChild(a);
                                a.click();
                                document.body.removeChild(a);
                              } else {
                                const fileContent = `NEW DIGITAL PHOTOS & STUDIO - ATTACHMENT VAULT\n-------------------------------------------------------\nOrder ID: ${selectedOrder.orderId}\nCustomer Name: ${selectedOrder.customerName}\nUploaded File: ${att.name}\nSize: ${att.size}\nDate: ${att.uploadedAt}\n\n[Verified File Content Entry]`;
                                const blob = new Blob([fileContent], { type: "text/plain;charset=utf-8" });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement("a");
                                a.href = url;
                                a.download = att.name.endsWith(".txt") ? att.name : `${att.name}.txt`;
                                document.body.appendChild(a);
                                a.click();
                                document.body.removeChild(a);
                                URL.revokeObjectURL(url);
                              }
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 hover:border-[#0071E3] text-neutral-700 dark:text-neutral-200 font-medium flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-[#1c1c1e] text-center text-neutral-400 border border-gray-200 dark:border-neutral-800">
                      No attachments added to this order yet.
                    </div>
                  )}
                </div>

                {/* NOTES SECTION */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-neutral-900 dark:text-white uppercase font-mono tracking-wider block">
                    Internal Order Notes
                  </span>
                  <textarea
                    rows={3}
                    placeholder="Add operational notes or instructions for studio staff..."
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full p-3 bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-2xl text-xs text-neutral-900 dark:text-white outline-none focus:border-[#0071E3] transition-all resize-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      disabled={isSavingNotes}
                      className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-semibold text-xs hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isSavingNotes ? "Saving..." : "Save Notes"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* STATUS CHANGE CONFIRMATION DIALOG */}
      <AnimatePresence>
        {pendingStatusChange && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-[#161617] border border-gray-200 dark:border-neutral-800 p-6 rounded-3xl shadow-2xl max-w-md w-full space-y-4"
            >
              <div className="flex items-center gap-3 text-amber-500">
                <AlertCircle className="w-6 h-6 shrink-0" />
                <h4 className="font-display font-semibold text-base text-neutral-900 dark:text-white">
                  Confirm Status Change
                </h4>
              </div>

              <div className="text-xs text-neutral-600 dark:text-neutral-300 space-y-2">
                {pendingStatusChange === "DELIVERED" ? (
                  <p className="font-bold text-sm text-neutral-900 dark:text-white bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                    "Mark this order as delivered?"
                  </p>
                ) : pendingStatusChange === "ARCHIVED" ? (
                  <p>
                    Are you sure you want to change order status to <strong className="text-neutral-900 dark:text-white">Archived</strong>? The order will be preserved in records.
                  </p>
                ) : (
                  <p>
                    Are you sure you want to update order status from <strong className="text-neutral-900 dark:text-white">{formatStageLabel(selectedOrder?.status || "ENQUIRY_RECEIVED")}</strong> to <strong className="text-[#0071E3] dark:text-[#2997FF]">{formatStageLabel(pendingStatusChange)}</strong>?
                  </p>
                )}

                <div className="pt-2 space-y-1">
                  <label className="text-[10px] text-neutral-400 font-mono">Optional Timeline Note</label>
                  <input
                    type="text"
                    placeholder="e.g. Verified dimensions with client via phone"
                    value={statusNoteInput}
                    onChange={(e) => setStatusNoteInput(e.target.value)}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl text-xs text-neutral-900 dark:text-white outline-none focus:border-[#0071E3]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingStatusChange(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmStatusChange}
                  disabled={isUpdatingStatus}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#0071E3] hover:bg-[#0077ED] text-white shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {isUpdatingStatus ? "Updating..." : "Confirm & Save"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE NEW MANUAL ORDER MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-[#161617] border border-gray-200 dark:border-neutral-800 p-6 rounded-3xl shadow-2xl max-w-lg w-full space-y-4 text-xs"
            >
              <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-neutral-800">
                <h4 className="font-display font-semibold text-base text-neutral-900 dark:text-white flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#0071E3]" />
                  Create Manual Order
                </h4>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-1 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateOrderSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 font-medium">Customer Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl text-xs text-neutral-900 dark:text-white outline-none focus:border-[#0071E3]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 font-medium">Phone</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      className="w-full p-2.5 bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl text-xs text-neutral-900 dark:text-white outline-none focus:border-[#0071E3]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 font-medium">Email</label>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={newCustomerEmail}
                      onChange={(e) => setNewCustomerEmail(e.target.value)}
                      className="w-full p-2.5 bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl text-xs text-neutral-900 dark:text-white outline-none focus:border-[#0071E3]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 font-medium">Order Channel Source</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value as OrderSource)}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl text-xs text-neutral-900 dark:text-white outline-none focus:border-[#0071E3]"
                  >
                    <option value="WALK_IN">Walk-In Customer</option>
                    <option value="WEBSITE">Website Entry</option>
                    <option value="EMAIL">Email Inquiry</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 font-medium">Initial Order Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Details about photo prints, frame specifications, or customer instructions..."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className="w-full p-2.5 bg-neutral-50 dark:bg-[#1c1c1e] border border-gray-200 dark:border-neutral-800 rounded-xl text-xs text-neutral-900 dark:text-white outline-none focus:border-[#0071E3] resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingOrder}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[#0071E3] hover:bg-[#0077ED] text-white shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isCreatingOrder ? "Creating..." : "Create Order"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
