import { useState, useEffect } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ui/ConfirmModal';

const ManageEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/employees', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setEmployees(data);
      }
    } catch (error) {
      toast.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, phone }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success('Employee added successfully');
        setIsAddModalOpen(false);
        setName('');
        setPhone('');
        fetchEmployees();
      } else {
        toast.error(data.message || 'Failed to add employee');
      }
    } catch (error) {
      toast.error('Error connecting to server');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = (id) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const executeDelete = async () => {
    if (!itemToDelete) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/employees/${itemToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await res.json();
      
      if (data.success) {
        toast.success('Employee removed');
        fetchEmployees();
      } else {
        toast.error('Failed to delete employee');
      }
    } catch (error) {
      toast.error('Error connecting to server');
    } finally {
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-[#1B1714] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-white/10">
        <div>
          <h1 className="text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] flex items-center gap-3">
            <Users className="text-primary dark:text-accent" /> Manage Employees
          </h1>
          <p className="text-gray-500 dark:text-[#A9A197] text-sm mt-1">Add, view, or remove employee records</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-primary dark:bg-accent text-white dark:text-dark px-4 py-2 rounded-lg font-medium hover:bg-dark dark:hover:bg-white transition-colors flex items-center gap-2 shadow-sm hover:shadow-md"
        >
          <Plus size={20} /> Add New
        </button>
      </div>

      <div className="bg-white dark:bg-[#1B1714] rounded-2xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden">
        {employees.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-gray-50 dark:bg-[#241F1B] rounded-full flex items-center justify-center mb-4">
              <Users size={32} className="text-gray-300 dark:text-white/20" />
            </div>
            <p className="text-gray-500 dark:text-[#A9A197]">No employees found. Add one to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#161311] border-b border-gray-100 dark:border-white/10">
                  <th className="p-4 font-semibold text-gray-600 dark:text-[#A9A197]">Name</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-[#A9A197]">Phone Number</th>
                  <th className="p-4 font-semibold text-gray-600 dark:text-[#A9A197] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {employees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                    <td className="p-4 font-medium text-dark dark:text-[#F5EFE6]">{emp.name}</td>
                    <td className="p-4 text-gray-600 dark:text-[#B5ADA3]">{emp.phone}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => confirmDelete(emp._id)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1B1714] rounded-2xl shadow-xl border border-transparent dark:border-white/10 w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 dark:border-white/10 flex justify-between items-center bg-gray-50/50 dark:bg-[#161311]">
              <h3 className="font-heading font-semibold text-xl text-dark dark:text-[#F5EFE6]">Add New Employee</h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-[#F5EFE6] transition-colors"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 bg-gray-50 dark:bg-[#241F1B] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:ring-accent/20 focus:border-primary dark:focus:border-accent transition-all"
                  placeholder="e.g. Ramesh Kumar"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1">Phone Number</label>
                <input 
                  type="text" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-3 bg-gray-50 dark:bg-[#241F1B] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:ring-accent/20 focus:border-primary dark:focus:border-accent transition-all"
                  placeholder="e.g. +91 9876543210"
                  required
                />
              </div>
              
              <div className="pt-2 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-6 py-2.5 text-gray-600 dark:text-[#B5ADA3] font-medium hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="px-8 py-2.5 bg-dark dark:bg-accent text-white dark:text-dark rounded-xl font-medium tracking-wide hover:bg-accent dark:hover:bg-white hover:shadow-lg hover:shadow-accent/30 transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting ? 'Saving...' : 'Save Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={executeDelete}
        title="Delete Employee"
        message="Are you sure you want to delete this employee? This action cannot be undone."
        confirmText="Delete"
      />
    </div>
  );
};

export default ManageEmployees;
