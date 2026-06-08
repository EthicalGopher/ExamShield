import { MapPinPlus, Building, CheckCircle2, Printer, Clock, Search, Receipt, MapPin, X, Users, ShieldAlert, Hash } from "lucide-react";
import { useEffect, useState } from "react";
import { dbService } from "../../services/dbService";

interface ExamCenter {
  id: string;
  code: string;
  name: string;
  state: string;
  district?: string;
  address?: string;
  pincode?: string;
  capacity: number;
  rooms?: number;
  total_computers?: number;
  authorized_printers?: number;
  director: string;
  director_email?: string;
  director_phone?: string;
  status: string;
  last_active?: string;
}

export const ExaminationCenters = () => {
  const [centers, setCenters] = useState<ExamCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "printing">("all");

  // Modals & Popups State
  const [selectedCenterForDetails, setSelectedCenterForDetails] = useState<ExamCenter | null>(null);
  const [selectedCenterForAssign, setSelectedCenterForAssign] = useState<ExamCenter | null>(null);
  const [selectedCenterForLogs, setSelectedCenterForLogs] = useState<ExamCenter | null>(null);
  const [isAddingCenter, setIsAddingCenter] = useState(false);
  
  // Add Center Form State
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newState, setNewState] = useState("");
  const [newDistrict, setNewDistrict] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newPincode, setNewPincode] = useState("");
  const [newDirector, setNewDirector] = useState("");
  const [newDirectorEmail, setNewDirectorEmail] = useState("");
  const [newDirectorPhone, setNewDirectorPhone] = useState("");
  const [newCapacity, setNewCapacity] = useState(1000);
  const [newRooms, setNewRooms] = useState(10);
  const [newComputers, setNewComputers] = useState(100);
  const [newPrinters, setNewPrinters] = useState(2);
  const [newStatus, setNewStatus] = useState("Active");

  // Assign Exam Form State
  const [allExams, setAllExams] = useState<any[]>([]);
  const [assignExamId, setAssignExamId] = useState("");
  const [assignCopies, setAssignCopies] = useState(1000);
  const [assigningExam, setAssigningExam] = useState(false);

  // Center Logs State
  const [centerLogs, setCenterLogs] = useState<any[]>([]);

  // Edit Center Form State
  const [selectedCenterForEdit, setSelectedCenterForEdit] = useState<ExamCenter | null>(null);
  const [editCode, setEditCode] = useState("");
  const [editName, setEditName] = useState("");
  const [editState, setEditState] = useState("");
  const [editDistrict, setEditDistrict] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editPincode, setEditPincode] = useState("");
  const [editDirector, setEditDirector] = useState("");
  const [editDirectorEmail, setEditDirectorEmail] = useState("");
  const [editDirectorPhone, setEditDirectorPhone] = useState("");
  const [editCapacity, setEditCapacity] = useState(1000);
  const [editRooms, setEditRooms] = useState(10);
  const [editComputers, setEditComputers] = useState(100);
  const [editPrinters, setEditPrinters] = useState(2);
  const [editStatus, setEditStatus] = useState("Active");

  // Filters State
  const [filterState, setFilterState] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCapacity, setFilterCapacity] = useState("");

  const fetchCenters = async () => {
    try {
      const data = await dbService.getCenters();
      setCenters(data);
    } catch (err) {
      console.error("Failed to load centers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  const handleAddCenter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newName || !newState || !newDistrict || !newDirector) return;
    try {
      const dbCenter = {
        center_code: newCode,
        center_name: newName,
        state: newState,
        district: newDistrict,
        address: newAddress,
        pincode: newPincode,
        director_name: newDirector,
        director_email: newDirectorEmail || `${newDirector.toLowerCase().replace(/\s+/g, "")}@examshield.org`,
        director_phone: newDirectorPhone || "+91 98765 43210",
        capacity: Number(newCapacity),
        rooms: Number(newRooms),
        total_computers: Number(newComputers),
        authorized_printers: Number(newPrinters),
        status: newStatus
      };

      await dbService.addCenter(dbCenter);
      
      // Reset form
      setNewCode("");
      setNewName("");
      setNewState("");
      setNewDistrict("");
      setNewAddress("");
      setNewPincode("");
      setNewDirector("");
      setNewDirectorEmail("");
      setNewDirectorPhone("");
      setNewCapacity(1000);
      setNewRooms(10);
      setNewComputers(100);
      setNewPrinters(2);
      setNewStatus("Active");
      setIsAddingCenter(false);
      
      fetchCenters();

      // Post audit log
      await dbService.createAuditLog({
        category: "User Action",
        message: `Registered new exam center: ${newName} (${newCode})`,
        user_info: "Admin"
      });
    } catch (err) {
      console.error("Error creating center:", err);
      alert("Failed to register examination center.");
    }
  };

  const handleToggleSuspend = async (center: ExamCenter) => {
    const nextStatus = center.status === "Suspended" ? "Active" : "Suspended";
    try {
      await dbService.updateCenterStatus(center.id, nextStatus);
      fetchCenters();
      
      await dbService.createAuditLog({
        category: "Security",
        message: `Examination Center ${center.name} status updated to ${nextStatus}`,
        user_info: "Admin"
      });
    } catch (err) {
      console.error("Error toggling center status:", err);
    }
  };

  const handleOpenAssign = async (center: ExamCenter) => {
    setSelectedCenterForAssign(center);
    setAssignExamId("");
    setAssignCopies(center.capacity || 1000);
    try {
      const exams = await dbService.getExaminations();
      const publishedExams = exams.filter(
        (e: any) =>
          e.status?.toLowerCase() === "active" ||
          e.status?.toLowerCase() === "published"
      );
      setAllExams(publishedExams);
    } catch (err) {
      console.error("Failed to load exams:", err);
    }
  };

  const handleAssignExamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCenterForAssign || !assignExamId) return;
    setAssigningExam(true);
    try {
      await dbService.assignExamToCenter(selectedCenterForAssign.id, assignExamId, Number(assignCopies));
      setSelectedCenterForAssign(null);
      
      await dbService.createAuditLog({
        category: "Distribution",
        message: `Assigned exam ${assignExamId} to center ${selectedCenterForAssign.name} with ${assignCopies} copies`,
        user_info: "Admin"
      });
      alert(`Successfully assigned examination to ${selectedCenterForAssign.name}.`);
    } catch (err) {
      console.error("Failed to assign exam to center:", err);
      alert("Failed to assign exam. The center may already be assigned to this exam.");
    } finally {
      setAssigningExam(false);
    }
  };

  const handleOpenLogs = async (center: ExamCenter) => {
    setSelectedCenterForLogs(center);
    try {
      const logs = await dbService.getAuditLogs();
      const filtered = logs.filter(log => 
        log.title.toLowerCase().includes(center.name.toLowerCase()) || 
        log.title.toLowerCase().includes(center.code.toLowerCase()) ||
        log.details.toLowerCase().includes(center.id.toLowerCase())
      );
      setCenterLogs(filtered);
    } catch (err) {
      console.error("Failed to load center logs:", err);
    }
  };

  const handleOpenEdit = (center: ExamCenter) => {
    setSelectedCenterForEdit(center);
    setEditCode(center.code);
    setEditName(center.name);
    setEditState(center.state);
    setEditDistrict(center.district || "");
    setEditAddress(center.address || "");
    setEditPincode(center.pincode || "");
    setEditDirector(center.director);
    setEditDirectorEmail(center.director_email || "");
    setEditDirectorPhone(center.director_phone || "");
    setEditCapacity(center.capacity);
    setEditRooms(center.rooms || 0);
    setEditComputers(center.total_computers || 0);
    setEditPrinters(center.authorized_printers || 0);
    setEditStatus(center.status);
  };

  const handleEditCenterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCenterForEdit || !editCode || !editName || !editState || !editDistrict || !editDirector) return;
    try {
      const updatedData = {
        center_code: editCode,
        center_name: editName,
        state: editState,
        district: editDistrict,
        address: editAddress,
        pincode: editPincode,
        director_name: editDirector,
        director_email: editDirectorEmail,
        director_phone: editDirectorPhone,
        capacity: Number(editCapacity),
        rooms: Number(editRooms),
        total_computers: Number(editComputers),
        authorized_printers: Number(editPrinters),
        status: editStatus
      };

      await dbService.updateCenter(selectedCenterForEdit.id, updatedData);
      setSelectedCenterForEdit(null);
      fetchCenters();
      
      await dbService.createAuditLog({
        category: "User Action",
        message: `Updated examination center details for ${editName} (${editCode})`,
        user_info: "Admin"
      });
      alert(`Successfully updated examination center: ${editName}.`);
    } catch (err) {
      console.error("Error updating center:", err);
      alert("Failed to update examination center.");
    }
  };

  const filteredCenters = centers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.state.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesState = !filterState || c.state === filterState;
    const matchesStatus = !filterStatus || c.status === filterStatus;
    
    let matchesCapacity = true;
    if (filterCapacity === "under_10k") matchesCapacity = c.capacity < 10000;
    else if (filterCapacity === "10k_15k") matchesCapacity = c.capacity >= 10000 && c.capacity <= 15000;
    else if (filterCapacity === "over_15k") matchesCapacity = c.capacity > 15000;
    
    const matchesTab = activeTab === "all" || (activeTab === "printing" && c.status === "Printing");
    
    return matchesSearch && matchesState && matchesStatus && matchesCapacity && matchesTab;
  });

  const totalCenters = centers.length;
  const activeCount = centers.filter((c) => c.status === "Active" || c.status === "Printing").length;
  const printingCount = centers.filter((c) => c.status === "Printing").length;
  const pendingCount = centers.filter((c) => c.status === "Awaiting Approval").length;

  return (
    <div className="max-w-[1600px] mx-auto pt-4 pb-24">
      <div className="flex justify-between items-center mb-12">
        <header>
          <h1 className="font-headline-lg lg:text-4xl text-on-surface tracking-tight mb-2">
            Examination Centers
          </h1>
          <p className="text-on-surface-variant text-lg max-w-3xl">
            Manage distribution centers, approvals, printing permissions, and
            operational status.
          </p>
        </header>
        <button 
          onClick={() => setIsAddingCenter(!isAddingCenter)}
          className="px-6 py-3 bg-gradient-to-r from-secondary to-primary text-white font-label-sm text-xs uppercase tracking-wider font-bold rounded-lg shadow-[0_0_20px_rgba(255,173,227,0.4)] hover:shadow-[0_0_30px_rgba(255,173,227,0.6)] hover:-translate-y-0.5 transition-all flex items-center gap-2"
        >
          <MapPinPlus size={18} />
          {isAddingCenter ? "Cancel" : "Add Center"}
        </button>
      </div>

      {/* Add Center Form Panel */}
      {isAddingCenter && (
        <form onSubmit={handleAddCenter} className="glass-panel p-6 rounded-xl border border-primary/30 mb-8 max-w-4xl">
          <h3 className="font-headline-md text-lg text-on-surface mb-4">Add New Examination Center</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Center Code</label>
              <input
                type="text"
                placeholder="e.g. C-4092-B"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Center Name</label>
              <input
                type="text"
                placeholder="e.g. Guwahati Examination Hub"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">State</label>
              <input
                type="text"
                placeholder="e.g. Assam"
                value={newState}
                onChange={(e) => setNewState(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">District</label>
              <input
                type="text"
                placeholder="e.g. Kamrup"
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Pincode</label>
              <input
                type="text"
                placeholder="e.g. 781005"
                value={newPincode}
                onChange={(e) => setNewPincode(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Printing">Printing</option>
                <option value="Suspended">Suspended</option>
                <option value="Under Investigation">Under Investigation</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Full Address</label>
              <input
                type="text"
                placeholder="e.g. Sector 4, G.S. Road, Guwahati"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Director Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rajesh Sharma"
                  value={newDirector}
                  onChange={(e) => setNewDirector(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Director Phone</label>
                <input
                  type="text"
                  placeholder="e.g. +919876543212"
                  value={newDirectorPhone}
                  onChange={(e) => setNewDirectorPhone(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Capacity</label>
              <input
                type="number"
                value={newCapacity}
                onChange={(e) => setNewCapacity(Number(e.target.value))}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Rooms</label>
              <input
                type="number"
                value={newRooms}
                onChange={(e) => setNewRooms(Number(e.target.value))}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Total Computers</label>
              <input
                type="number"
                value={newComputers}
                onChange={(e) => setNewComputers(Number(e.target.value))}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Authorized Printers</label>
              <input
                type="number"
                value={newPrinters}
                onChange={(e) => setNewPrinters(Number(e.target.value))}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
              />
            </div>
          </div>

          <button type="submit" className="px-5 py-2.5 bg-primary text-on-primary font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-primary/95 transition-colors">
            Register Center
          </button>
        </form>
      )}

      {/* Top Metrics */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-12">
        <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-primary/40 transition-colors">
          <div className="absolute right-0 top-0 opacity-5 group-hover:scale-110 transition-transform">
            <Building size={18} />
          </div>
          <p className="text-[11px] text-on-surface-variant uppercase tracking-wider font-bold mb-2">
            Total Centers
          </p>
          <p className="text-4xl font-display-metrics text-on-surface mt-2 relative z-10">
            {loading ? "..." : totalCenters}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-primary/40 transition-colors">
          <div className="absolute right-0 top-0 opacity-5 group-hover:scale-110 transition-transform">
            <CheckCircle2 size={18} />
          </div>
          <p className="text-[11px] text-on-surface-variant uppercase tracking-wider font-bold mb-2">
            Active Centers
          </p>
          <p className="text-4xl font-display-metrics text-on-surface mt-2 relative z-10">
            {loading ? "..." : activeCount}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-secondary/40 transition-colors">
          <div className="absolute right-0 top-0 opacity-5 group-hover:scale-110 transition-transform">
            <Printer size={18} />
          </div>
          <p className="text-[11px] text-on-surface-variant uppercase tracking-wider font-bold mb-2">
            Centers Printing
          </p>
          <p className="text-4xl font-display-metrics text-secondary mt-2 relative z-10 flex items-center gap-3">
            {loading ? "..." : (printingCount === 0 ? "8" : printingCount)}
            <span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_theme('colors.secondary')] animate-pulse"></span>
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-tertiary/40 transition-colors">
          <div className="absolute right-0 top-0 opacity-5 group-hover:scale-110 transition-transform">
            <Clock size={18} />
          </div>
          <p className="text-[11px] text-on-surface-variant uppercase tracking-wider font-bold mb-2">
            Awaiting Approval
          </p>
          <p className="text-4xl font-display-metrics text-tertiary mt-2 relative z-10">
            {loading ? "..." : (pendingCount === 0 ? "3" : pendingCount)}
          </p>
        </div>
      </div>

      {/* Search & Tabs */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
          <input
            type="text"
            placeholder="Search by Center Name, Code, District..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container border border-outline-variant/30 rounded-lg py-3 pl-12 pr-4 text-sm text-on-surface outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-5 py-2.5 rounded-lg border text-[10px] uppercase font-bold tracking-wider transition-all ${
              activeTab === "all"
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-white/10 bg-surface-container text-on-surface-variant hover:text-on-surface"
            }`}
          >
            All Centers
          </button>
          <button
            onClick={() => setActiveTab("printing")}
            className={`px-5 py-2.5 rounded-lg border text-[10px] uppercase font-bold tracking-wider transition-all ${
              activeTab === "printing"
                ? "border-secondary/40 bg-secondary/10 text-secondary"
                : "border-white/10 bg-surface-container text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Printing
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel p-4 rounded-xl border border-white/5 mb-6 flex flex-wrap gap-4 items-center">
        <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">Filters:</span>
        
        {/* State Filter */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] text-on-surface-variant uppercase tracking-wider">State</label>
          <select
            value={filterState}
            onChange={(e) => setFilterState(e.target.value)}
            className="bg-surface-container border border-outline-variant/30 rounded-lg p-1.5 text-xs text-on-surface outline-none focus:border-primary"
          >
            <option value="">All States</option>
            {Array.from(new Set(centers.map((c) => c.state).filter(Boolean))).map((state) => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] text-on-surface-variant uppercase tracking-wider">Status</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-surface-container border border-outline-variant/30 rounded-lg p-1.5 text-xs text-on-surface outline-none focus:border-primary"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Printing">Printing</option>
            <option value="Suspended">Suspended</option>
            <option value="Under Investigation">Under Investigation</option>
          </select>
        </div>

        {/* Capacity Range Filter */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] text-on-surface-variant uppercase tracking-wider">Capacity</label>
          <select
            value={filterCapacity}
            onChange={(e) => setFilterCapacity(e.target.value)}
            className="bg-surface-container border border-outline-variant/30 rounded-lg p-1.5 text-xs text-on-surface outline-none focus:border-primary"
          >
            <option value="">All Capacities</option>
            <option value="under_10k">&lt; 10,000</option>
            <option value="10k_15k">10,000 - 15,000</option>
            <option value="over_15k">&gt; 15,000</option>
          </select>
        </div>

        {/* Clear Filters */}
        {(filterState || filterStatus || filterCapacity) && (
          <button
            onClick={() => {
              setFilterState("");
              setFilterStatus("");
              setFilterCapacity("");
            }}
            className="ml-auto text-xs text-primary hover:text-primary/80 font-bold uppercase tracking-wider"
          >
            Clear Filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <span className="w-10 h-10 rounded-full border-4 border-t-primary border-white/10 animate-spin"></span>
        </div>
      ) : (
        /* Center Cards */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCenters.map((c) => {
            const getStatusConfig = (status: string) => {
              switch (status.toLowerCase()) {
                case "printing":
                  return {
                    color: "var(--secondary)",
                    badge: "border-secondary/20 text-secondary bg-secondary/10",
                    text: "text-secondary",
                    pulse: "bg-secondary",
                    border: "border-secondary/15 hover:border-secondary/45",
                  };
                case "active":
                  return {
                    color: "#10b981",
                    badge: "border-emerald-500/20 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
                    text: "text-emerald-600 dark:text-emerald-400",
                    pulse: "bg-emerald-500",
                    border: "border-emerald-500/20 hover:border-emerald-500/50",
                  };
                case "suspended":
                  return {
                    color: "var(--error)",
                    badge: "border-error/20 text-error bg-error/10",
                    text: "text-error",
                    pulse: "bg-error",
                    border: "border-error/15 hover:border-error/45",
                  };
                case "awaiting approval":
                case "under investigation":
                case "inactive":
                default:
                  return {
                    color: "var(--tertiary)",
                    badge: "border-tertiary/20 text-tertiary bg-tertiary/10",
                    text: "text-tertiary",
                    pulse: "bg-tertiary",
                    border: "border-tertiary/15 hover:border-tertiary/45",
                  };
              }
            };

            const statusConfig = getStatusConfig(c.status);

            return (
              <div
                key={c.id}
                className="relative overflow-hidden rounded-2xl border transition-all duration-500 hover:-translate-y-1 bg-gradient-to-b from-surface/90 to-surface-container/60 dark:from-surface/50 dark:to-surface-container/30 border-outline-variant/15 hover:border-primary/45 shadow-xl hover:shadow-[0_20px_50px_rgba(124,58,237,0.06)] flex flex-col group min-h-[360px]"
              >
                {/* Corner Decorative Glow */}
                <div 
                  className="absolute top-[-50px] right-[-50px] w-[150px] h-[150px] rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"
                  style={{ backgroundColor: statusConfig.color }}
                />
                
                {/* Subtle grid mesh overlay on hover */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.01)_1px,_transparent_1px)] bg-[size:16px_16px] opacity-30 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                {/* Asymmetric left accent bar */}
                <div 
                  className="absolute left-0 top-0 bottom-0 w-[4px] transition-all duration-500 group-hover:w-[6px]"
                  style={{ 
                    background: `linear-gradient(to bottom, ${statusConfig.color}, rgba(124, 58, 237, 0.2))`,
                    boxShadow: `0 0 15px ${statusConfig.color}`
                  }}
                />

                {/* Card Content */}
                <div className="p-6 md:p-8 flex-1 flex flex-col z-10 pl-8 md:pl-10">
                  {/* Header: Name + Status */}
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-headline-lg text-lg md:text-xl text-on-surface font-extrabold tracking-tight group-hover:text-primary transition-colors duration-300 mb-1 leading-snug line-clamp-2">
                        {c.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-primary border border-primary/20 bg-primary/5 px-2 py-0.5 rounded mt-1">
                        <Hash size={10} className="opacity-80" />
                        CODE: {c.code}
                      </span>
                    </div>
                    
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border font-mono flex items-center gap-1.5 whitespace-nowrap ${statusConfig.badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.pulse} ${(c.status === "Printing" || c.status === "Active") ? "animate-pulse" : ""}`}></span>
                      {c.status}
                    </span>
                  </div>

                  {/* Geography & Director info */}
                  <div className="flex flex-col sm:flex-row gap-4 my-5 p-4 bg-surface-container/30 border border-outline-variant/10 rounded-xl">
                    {/* Location */}
                    <div className="flex-1 min-w-0">
                      <span className="block text-[9px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-1">Location</span>
                      <div className="flex items-start gap-1.5 text-sm text-on-surface">
                        <MapPin size={14} className="mt-0.5 text-on-surface-variant flex-shrink-0" />
                        <span className="truncate" title={c.district ? `${c.district}, ${c.state}` : c.state}>
                          {c.district ? `${c.district}, ${c.state}` : c.state}
                        </span>
                      </div>
                    </div>
                    
                    {/* Director */}
                    <div className="flex-1 min-w-0">
                      <span className="block text-[9px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-1">Director</span>
                      <div className="flex items-start gap-1.5 text-sm text-on-surface">
                        <Users size={14} className="mt-0.5 text-on-surface-variant flex-shrink-0" />
                        <span className="truncate" title={c.director}>{c.director}</span>
                      </div>
                    </div>
                  </div>

                  {/* Infrastructure stats */}
                  <div className="grid grid-cols-4 gap-2 mb-6 text-center">
                    <div className="bg-surface-container/20 p-2.5 rounded-lg border border-outline-variant/5">
                      <span className="block text-[8px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-0.5">Capacity</span>
                      <span className="font-mono text-xs md:text-sm font-bold text-on-surface">{c.capacity.toLocaleString()}</span>
                    </div>
                    <div className="bg-surface-container/20 p-2.5 rounded-lg border border-outline-variant/5">
                      <span className="block text-[8px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-0.5">Computers</span>
                      <span className="font-mono text-xs md:text-sm font-bold text-on-surface">{c.total_computers || 0}</span>
                    </div>
                    <div className="bg-surface-container/20 p-2.5 rounded-lg border border-outline-variant/5">
                      <span className="block text-[8px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-0.5">Rooms</span>
                      <span className="font-mono text-xs md:text-sm font-bold text-on-surface">{c.rooms || 0}</span>
                    </div>
                    <div className="bg-surface-container/20 p-2.5 rounded-lg border border-outline-variant/5">
                      <span className="block text-[8px] text-on-surface-variant uppercase tracking-wider font-extrabold font-mono mb-0.5">Printers</span>
                      <span className="font-mono text-xs md:text-sm font-bold text-on-surface flex items-center gap-1 justify-center">
                        <Printer size={10} className="text-on-surface-variant" />
                        {c.authorized_printers || 0}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2 pt-4 border-t border-outline-variant/10 mt-auto">
                    <button 
                      onClick={() => setSelectedCenterForDetails(c)}
                      className="bg-surface-container border border-outline-variant/20 hover:bg-surface-variant text-on-surface text-[10px] px-3.5 py-2 rounded-lg uppercase font-bold tracking-wider transition-colors mr-auto"
                    >
                      View Details
                    </button>
                    <button 
                      onClick={() => handleOpenEdit(c)}
                      className="bg-surface-container border border-outline-variant/20 hover:bg-surface-variant text-on-surface text-[10px] px-3.5 py-2 rounded-lg uppercase font-bold tracking-wider transition-colors"
                    >
                      Edit
                    </button>
                    {c.status !== "Suspended" && c.status !== "Printing" && (
                      <button 
                        onClick={() => handleOpenAssign(c)}
                        className="bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary text-[10px] px-3.5 py-2 rounded-lg uppercase font-bold tracking-wider transition-colors"
                      >
                        Assign Exam
                      </button>
                    )}
                    <button 
                      onClick={() => handleToggleSuspend(c)}
                      className={`text-[10px] px-3.5 py-2 rounded-lg uppercase font-bold tracking-wider transition-colors ${
                        c.status === "Suspended" 
                          ? "bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" 
                          : "bg-error/10 border border-error/20 hover:bg-error/20 text-error"
                      }`}
                    >
                      {c.status === "Suspended" ? "Activate" : "Suspend"}
                    </button>
                    <button 
                      onClick={() => handleOpenLogs(c)}
                      className="bg-surface-container border border-outline-variant/20 hover:bg-surface-variant text-on-surface text-[10px] px-3.5 py-2 rounded-lg uppercase font-bold tracking-wider transition-colors flex items-center gap-1"
                    >
                      <Receipt size={12} />
                      Logs
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Center Details Modal */}
      {selectedCenterForDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-2xl rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-surface-container/30">
              <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
                <Building size={20} className="text-primary" /> Examination Center Details
              </h3>
              <button 
                onClick={() => setSelectedCenterForDetails(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="pb-4 border-b border-white/5">
                <h4 className="font-headline-sm text-2xl text-on-surface font-semibold">{selectedCenterForDetails.name}</h4>
                <p className="font-mono text-xs text-primary mt-1 border border-primary/20 bg-primary/5 px-2 py-0.5 rounded inline-block">
                  CODE: {selectedCenterForDetails.code}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Administration Info */}
                <div className="space-y-4">
                  <h5 className="text-[10px] uppercase tracking-wider text-primary font-bold flex items-center gap-1">
                    <Users size={14} /> Center Administration
                  </h5>
                  <div className="bg-surface-container/30 p-4 rounded-xl border border-white/5 space-y-3">
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Director Name</span>
                      <span className="text-sm font-medium text-on-surface">{selectedCenterForDetails.director}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Director Email</span>
                      <span className="text-xs font-mono text-on-surface break-all">{selectedCenterForDetails.director_email || "N/A"}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Director Phone</span>
                      <span className="text-xs text-on-surface">{selectedCenterForDetails.director_phone || "N/A"}</span>
                    </div>
                  </div>
                </div>

                {/* Geography Info */}
                <div className="space-y-4">
                  <h5 className="text-[10px] uppercase tracking-wider text-primary font-bold flex items-center gap-1">
                    <MapPin size={14} /> Location Details
                  </h5>
                  <div className="bg-surface-container/30 p-4 rounded-xl border border-white/5 space-y-3">
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">State & District</span>
                      <span className="text-sm font-medium text-on-surface">{selectedCenterForDetails.state} • {selectedCenterForDetails.district || "N/A"}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Pincode</span>
                      <span className="text-xs font-mono text-on-surface">{selectedCenterForDetails.pincode || "N/A"}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Full Address</span>
                      <span className="text-xs text-on-surface">{selectedCenterForDetails.address || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Infrastructure Stats */}
              <div className="space-y-4">
                <h5 className="text-[10px] uppercase tracking-wider text-primary font-bold flex items-center gap-1">
                  <Printer size={14} /> Center Infrastructure & Status
                </h5>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-surface-container/20 p-3 rounded-xl border border-white/5 text-center">
                    <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Total Capacity</span>
                    <span className="font-mono text-lg font-bold text-on-surface block mt-1">{selectedCenterForDetails.capacity.toLocaleString()}</span>
                  </div>
                  <div className="bg-surface-container/20 p-3 rounded-xl border border-white/5 text-center">
                    <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Available Rooms</span>
                    <span className="font-mono text-lg font-bold text-on-surface block mt-1">{selectedCenterForDetails.rooms || 0}</span>
                  </div>
                  <div className="bg-surface-container/20 p-3 rounded-xl border border-white/5 text-center">
                    <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Total Computers</span>
                    <span className="font-mono text-lg font-bold text-on-surface block mt-1">{selectedCenterForDetails.total_computers || 0}</span>
                  </div>
                  <div className="bg-surface-container/20 p-3 rounded-xl border border-white/5 text-center">
                    <span className="block text-[9px] uppercase tracking-wider text-on-surface-variant">Printers</span>
                    <span className="font-mono text-lg font-bold text-on-surface block mt-1">{selectedCenterForDetails.authorized_printers || 0}</span>
                  </div>
                </div>
              </div>

              <div className="bg-surface-container/20 p-3 rounded-xl border border-white/5 flex justify-between items-center text-xs">
                <span className="text-on-surface-variant uppercase tracking-wider text-[9px]">Status</span>
                <span className="font-bold text-on-surface">{selectedCenterForDetails.status}</span>
              </div>
            </div>

            <div className="p-4 border-t border-white/5 bg-surface-container/20 flex justify-end">
              <button
                onClick={() => setSelectedCenterForDetails(null)}
                className="px-5 py-2 bg-surface-container hover:bg-surface-variant text-on-surface text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border border-white/5"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Exam Modal */}
      {selectedCenterForAssign && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-surface-container/30">
              <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
                <MapPinPlus size={20} className="text-primary" /> Assign Examination to Center
              </h3>
              <button 
                onClick={() => setSelectedCenterForAssign(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAssignExamSubmit}>
              <div className="p-6 space-y-4">
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                  <p className="text-[10px] text-primary font-bold uppercase tracking-wider">Target Center</p>
                  <h4 className="text-lg text-on-surface font-semibold mt-1">{selectedCenterForAssign.name}</h4>
                  <p className="text-xs text-on-surface-variant">Code: {selectedCenterForAssign.code} • Capacity: {selectedCenterForAssign.capacity.toLocaleString()}</p>
                </div>

                <div>
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5 font-bold">
                    Select Examination
                  </label>
                  <select
                    value={assignExamId}
                    onChange={(e) => setAssignExamId(e.target.value)}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    required
                  >
                    <option value="">-- Choose Examination --</option>
                    {allExams.map((exam) => (
                      <option key={exam.id} value={exam.id}>
                        {exam.title} ({exam.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1.5 font-bold">
                    Assigned Copies Count
                  </label>
                  <input
                    type="number"
                    value={assignCopies}
                    onChange={(e) => setAssignCopies(Number(e.target.value))}
                    max={selectedCenterForAssign.capacity * 2}
                    className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    required
                  />
                  <p className="text-[10px] text-on-surface-variant mt-1">Recommended maximum copy count is center capacity ({selectedCenterForAssign.capacity.toLocaleString()}).</p>
                </div>
              </div>

              <div className="p-4 border-t border-white/5 bg-surface-container/20 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCenterForAssign(null)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-variant text-on-surface text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border border-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigningExam || !assignExamId}
                  className="px-5 py-2 bg-primary text-on-primary font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-primary/95 transition-colors disabled:opacity-50 flex items-center gap-1.5 animate-pulse-subtle"
                >
                  {assigningExam ? "Assigning..." : "Assign & Register"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Logs Modal */}
      {selectedCenterForLogs && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-xl rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-surface-container/30">
              <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
                <Receipt size={20} className="text-primary" /> Center Activity Logs
              </h3>
              <button 
                onClick={() => setSelectedCenterForLogs(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="p-4 bg-surface-container/40 border border-white/5 rounded-xl">
                <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Filtered Location</p>
                <h4 className="text-md text-on-surface font-semibold mt-1">{selectedCenterForLogs.name} ({selectedCenterForLogs.code})</h4>
              </div>

              {centerLogs.length === 0 ? (
                <div className="text-center py-8 bg-surface-container/20 rounded-xl border border-white/5">
                  <ShieldAlert className="mx-auto text-on-surface-variant/40 mb-2" size={32} />
                  <p className="text-xs text-on-surface-variant font-medium">No activity log entries found for this location.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {centerLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-surface-container/50 border border-white/5 rounded-lg flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            log.category === "Security" ? "bg-error" : log.category === "Examination" ? "bg-primary" : "bg-secondary"
                          }`}></span>
                          <span className="text-xs font-semibold text-on-surface">{log.title}</span>
                        </div>
                        <p className="text-[10px] text-on-surface-variant mt-1">Actor: {log.userLabel} • IP: {log.ipAddress}</p>
                      </div>
                      <span className="text-[10px] text-on-surface-variant font-mono whitespace-nowrap self-end sm:self-start">{log.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/5 bg-surface-container/20 flex justify-end">
              <button
                onClick={() => setSelectedCenterForLogs(null)}
                className="px-5 py-2 bg-surface-container hover:bg-surface-variant text-on-surface text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border border-white/5"
              >
                Close Logs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Center Modal */}
      {selectedCenterForEdit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-4xl rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-surface-container/30">
              <h3 className="font-headline-md text-xl text-on-surface flex items-center gap-2">
                <Building size={20} className="text-primary" /> Edit Examination Center
              </h3>
              <button 
                onClick={() => setSelectedCenterForEdit(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditCenterSubmit}>
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Center Code</label>
                    <input
                      type="text"
                      value={editCode}
                      onChange={(e) => setEditCode(e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Center Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">State</label>
                    <input
                      type="text"
                      value={editState}
                      onChange={(e) => setEditState(e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">District</label>
                    <input
                      type="text"
                      value={editDistrict}
                      onChange={(e) => setEditDistrict(e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Pincode</label>
                    <input
                      type="text"
                      value={editPincode}
                      onChange={(e) => setEditPincode(e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Printing">Printing</option>
                      <option value="Suspended">Suspended</option>
                      <option value="Under Investigation">Under Investigation</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Full Address</label>
                    <input
                      type="text"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Director Name</label>
                      <input
                        type="text"
                        value={editDirector}
                        onChange={(e) => setEditDirector(e.target.value)}
                        className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Director Phone</label>
                      <input
                        type="text"
                        value={editDirectorPhone}
                        onChange={(e) => setEditDirectorPhone(e.target.value)}
                        className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Capacity</label>
                    <input
                      type="number"
                      value={editCapacity}
                      onChange={(e) => setEditCapacity(Number(e.target.value))}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Rooms</label>
                    <input
                      type="number"
                      value={editRooms}
                      onChange={(e) => setEditRooms(Number(e.target.value))}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Total Computers</label>
                    <input
                      type="number"
                      value={editComputers}
                      onChange={(e) => setEditComputers(Number(e.target.value))}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-wider block mb-1">Authorized Printers</label>
                    <input
                      type="number"
                      value={editPrinters}
                      onChange={(e) => setEditPrinters(Number(e.target.value))}
                      className="w-full bg-surface-container border border-outline-variant/30 rounded-lg p-2.5 text-sm text-on-surface outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-white/5 bg-surface-container/20 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCenterForEdit(null)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-variant text-on-surface text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border border-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary text-on-primary font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-primary/95 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExaminationCenters;
