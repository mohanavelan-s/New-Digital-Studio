import React, { useState } from "react";
import { 
  CheckSquare, 
  Plus, 
  Calendar, 
  Clock, 
  PhoneCall, 
  UserCheck, 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  Filter,
  X
} from "lucide-react";
import { CRMTask, LICCustomer } from "../../modules/lic/types";

interface LICTasksAndFollowupsProps {
  tasks: CRMTask[];
  customers: LICCustomer[];
  onAddTask: (taskData: any) => void;
  onUpdateTaskStatus: (taskId: string, status: "Pending" | "Completed" | "Cancelled") => void;
}

export const LICTasksAndFollowups: React.FC<LICTasksAndFollowupsProps> = ({
  tasks,
  customers,
  onAddTask,
  onUpdateTaskStatus
}) => {
  const [filterStatus, setFilterStatus] = useState("Pending");
  const [showAddModal, setShowAddModal] = useState(false);

  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || "");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskType, setTaskType] = useState<"Call" | "Meeting" | "Proposal" | "Document Pickup" | "Policy Handover">("Call");
  const [dueDate, setDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [notes, setNotes] = useState("");

  const filteredTasks = tasks.filter(t => filterStatus === "All" || t.status === filterStatus);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedCustomerId) return;

    const cust = customers.find(c => c.id === selectedCustomerId);
    onAddTask({
      customerId: selectedCustomerId,
      customerName: cust?.name || "Client",
      type: taskType,
      title: taskTitle.trim(),
      dueDate,
      priority,
      notes
    });

    setShowAddModal(false);
    setTaskTitle("");
    setNotes("");
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterStatus("Pending")}
            className={`text-xs px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${
              filterStatus === "Pending" ? "bg-amber-500 text-slate-950 font-bold border-amber-500" : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
            }`}
          >
            Pending ({tasks.filter(t => t.status === "Pending").length})
          </button>
          <button
            onClick={() => setFilterStatus("Completed")}
            className={`text-xs px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${
              filterStatus === "Completed" ? "bg-emerald-600 text-white font-bold border-emerald-600" : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
            }`}
          >
            Completed ({tasks.filter(t => t.status === "Completed").length})
          </button>
          <button
            onClick={() => setFilterStatus("All")}
            className={`text-xs px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${
              filterStatus === "All" ? "bg-blue-600 text-white font-bold border-blue-600" : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
            }`}
          >
            All Tasks
          </button>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Schedule New Follow-Up
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500">
            No tasks found matching current filter.
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div 
              key={task.id} 
              className={`bg-white dark:bg-slate-900 rounded-xl border p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                task.status === "Completed" ? "opacity-60 border-slate-200 dark:border-slate-800" : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => onUpdateTaskStatus(task.id, task.status === "Completed" ? "Pending" : "Completed")}
                  className={`mt-0.5 p-1 rounded-lg border cursor-pointer transition ${
                    task.status === "Completed" ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-600 border-slate-300 dark:border-slate-700"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      task.priority === "High" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"
                    }`}>
                      {task.priority} Priority
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                      {task.type}
                    </span>
                  </div>

                  <h4 className={`font-bold text-sm mt-1 ${task.status === "Completed" ? "line-through text-slate-500" : "text-slate-900 dark:text-white"}`}>
                    {task.title}
                  </h4>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                    <span>Client: <strong className="text-slate-800 dark:text-slate-200">{task.customerName}</strong></span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Due: {task.dueDate}
                    </span>
                    {task.notes && <span>Note: {task.notes}</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {task.status === "Pending" && (
                  <button
                    onClick={() => onUpdateTaskStatus(task.id, "Completed")}
                    className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 font-semibold text-xs px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/40 cursor-pointer"
                  >
                    Mark Done
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Schedule Client Task / Follow-up</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Select Client</label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Call client regarding Jeevan Labh proposal"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Type</label>
                  <select
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="Call">Phone Call</option>
                    <option value="Meeting">In-Person Meeting</option>
                    <option value="Proposal">Send Proposal</option>
                    <option value="Document Pickup">Document Pickup</option>
                    <option value="Policy Handover">Policy Handover</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional details or instructions..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold cursor-pointer"
                >
                  Schedule Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
