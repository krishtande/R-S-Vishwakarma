import { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  Upload,
  Sofa,
  PenTool,
  Building2,
  Zap,
  Palette,
  Paintbrush,
  Droplets,
  Hammer,
  GlassWater,
  Blinds,
  Wind,
  Wrench,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ui/ConfirmModal';
import SkeletonLoader from '../../components/ui/SkeletonLoader';
import { adminFetch } from '../../utils/adminApi';

const ICON_OPTIONS = [
  'Sofa',
  'PenTool',
  'Building2',
  'Zap',
  'Palette',
  'Paintbrush',
  'Droplets',
  'Hammer',
  'GlassWater',
  'Blinds',
  'Wind',
  'Wrench',
];

const iconMap = {
  Sofa,
  PenTool,
  Building2,
  Zap,
  Palette,
  Paintbrush,
  Droplets,
  Hammer,
  GlassWater,
  Blinds,
  Wind,
  Wrench,
};

const EMPTY_FORM = {
  title: '',
  shortDescription: '',
  image: '',
  iconName: 'Sofa',
  quoteInterest: 'Interior Design',
  itemsText: '',
  featured: false,
  order: 0,
};

const ManageServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);

  const [formData, setFormData] = useState(EMPTY_FORM);

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/services');
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setServices(data.data);
      }
    } catch {
      toast.error('Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const openAddForm = () => {
    setEditMode(false);
    setEditId(null);
    setFormData({
      ...EMPTY_FORM,
      order: services.length + 1,
    });
    setImageFile(null);
    setImagePreview('');
    setShowForm(true);
  };

  const handleEdit = (service) => {
    setEditMode(true);
    setEditId(service._id || service.id);
    setFormData({
      title: service.title || '',
      shortDescription: service.shortDescription || '',
      image: service.image || '',
      iconName: service.iconName || 'Sofa',
      quoteInterest: service.quoteInterest || 'Interior Design',
      itemsText: Array.isArray(service.items) ? service.items.join(', ') : '',
      featured: Boolean(service.featured),
      order: service.order ?? 0,
    });
    setImageFile(null);
    setImagePreview(service.image || '');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = formData.image.trim();

      if (imageFile) {
        setUploadingImage(true);
        const uploadPayload = new FormData();
        uploadPayload.append('image', imageFile);

        const uploadRes = await adminFetch('/api/upload', {
          method: 'POST',
          body: uploadPayload,
        });
        const uploadData = await uploadRes.json();
        setUploadingImage(false);

        if (!uploadRes.ok || !uploadData.success) {
          toast.error(uploadData.message || 'Image upload failed');
          setSaving(false);
          return;
        }
        imageUrl = uploadData.url;
      }

      const items = formData.itemsText
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        title: formData.title.trim(),
        shortDescription: formData.shortDescription.trim(),
        image: imageUrl,
        iconName: formData.iconName,
        quoteInterest: formData.quoteInterest,
        items,
        featured: Boolean(formData.featured),
        order: Number(formData.order) || 0,
      };

      const url = editMode ? `/api/services/${editId}` : '/api/services';
      const method = editMode ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(`Service successfully ${editMode ? 'updated' : 'added'}`);
        setShowForm(false);
        fetchServices();
      } else {
        toast.error(data.message || `Failed to ${editMode ? 'update' : 'add'} service`);
      }
    } catch {
      toast.error('Error connecting to server');
    } finally {
      setUploadingImage(false);
      setSaving(false);
    }
  };

  const confirmDelete = (service) => {
    setServiceToDelete(service._id || service.id);
    setIsDeleteModalOpen(true);
  };

  const executeDelete = async () => {
    if (!serviceToDelete) return;
    try {
      const res = await adminFetch(`/api/services/${serviceToDelete}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success('Service deleted successfully');
        fetchServices();
      } else {
        toast.error(data.message || 'Failed to delete service');
      }
    } catch {
      toast.error('Error connecting to server');
    } finally {
      setIsDeleteModalOpen(false);
      setServiceToDelete(null);
    }
  };

  const filteredServices = services.filter((svc) =>
    (svc.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (svc.shortDescription || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
            Manage Services
          </h1>
          <p className="text-gray-500 dark:text-[#A9A197]">
            Add, edit, upload photos, or remove services shown on the public website and Quote form.
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="bg-primary dark:bg-accent text-white dark:text-dark px-5 py-2.5 rounded-xl font-medium hover:bg-dark dark:hover:bg-white transition-colors flex items-center gap-2 shadow-sm w-max"
        >
          <Plus size={18} /> Add Service
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] overflow-y-auto flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1B1714] rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-white/20 dark:border-white/10">
            <div className="flex justify-between items-center p-6 sm:p-8 border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-[#161311] sticky top-0 z-10">
              <h2 className="text-2xl font-bold font-heading text-dark dark:text-[#F5EFE6]">
                {editMode ? 'Edit Service' : 'Add Service'}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-full text-gray-400 hover:text-dark dark:hover:text-[#F5EFE6] hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g. Custom Cabinetry"
                    className="w-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] rounded-xl p-3 focus:ring-2 focus:ring-primary/20 dark:focus:ring-accent/20 focus:border-primary dark:focus:border-accent outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1">
                    Icon
                  </label>
                  <select
                    name="iconName"
                    value={formData.iconName}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 dark:border-white/10 rounded-xl p-3 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] focus:ring-2 focus:ring-primary/20 dark:focus:ring-accent/20 outline-none"
                  >
                    {ICON_OPTIONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1">
                    Quote Category
                  </label>
                  <select
                    name="quoteInterest"
                    value={formData.quoteInterest}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 dark:border-white/10 rounded-xl p-3 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] focus:ring-2 focus:ring-primary/20 dark:focus:ring-accent/20 outline-none"
                  >
                    <option value="Custom Furniture">Custom Furniture</option>
                    <option value="Interior Design">Interior Design</option>
                    <option value="Repair & Restoration">Repair & Restoration</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] rounded-xl p-3 focus:ring-2 focus:ring-primary/20 dark:focus:ring-accent/20 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1">
                  Short Description *
                </label>
                <textarea
                  name="shortDescription"
                  rows="3"
                  required
                  value={formData.shortDescription}
                  onChange={handleInputChange}
                  placeholder="Brief summary of craftsmanship and deliverables..."
                  className="w-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] rounded-xl p-3 focus:ring-2 focus:ring-primary/20 dark:focus:ring-accent/20 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1">
                  Sub-services / Deliverables (comma-separated)
                </label>
                <input
                  type="text"
                  name="itemsText"
                  value={formData.itemsText}
                  onChange={handleInputChange}
                  placeholder="Modular Kitchen, Wardrobe, TV Unit, Custom Table"
                  className="w-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] rounded-xl p-3 focus:ring-2 focus:ring-primary/20 dark:focus:ring-accent/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-2">
                  Service Image (Upload or URL)
                </label>
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary/10 dark:bg-accent/20 text-primary dark:text-accent hover:bg-primary/20 dark:hover:bg-accent/30 text-sm font-medium cursor-pointer transition-colors">
                      <Upload size={16} />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      name="image"
                      value={formData.image}
                      onChange={(e) => {
                        handleInputChange(e);
                        if (!imageFile) setImagePreview(e.target.value);
                      }}
                      placeholder="https://... or uploaded image path"
                      className="flex-1 w-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] rounded-xl p-2.5 text-sm outline-none"
                    />
                  </div>
                  {(imagePreview || formData.image) && (
                    <div className="w-28 h-20 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10 shadow-sm">
                      <img
                        src={imagePreview || formData.image}
                        alt="Service preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 bg-gray-50 dark:bg-[#161311] p-4 rounded-xl border border-transparent dark:border-white/10">
                <input
                  type="checkbox"
                  id="service-featured"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                  className="w-5 h-5 rounded border-gray-300 dark:border-white/20 text-primary dark:text-accent"
                />
                <label
                  htmlFor="service-featured"
                  className="text-sm font-medium text-gray-700 dark:text-[#D4CCC2] cursor-pointer select-none"
                >
                  Highlight this service on Homepage
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 rounded-xl font-medium text-gray-600 dark:text-[#B5ADA3] hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-8 py-2.5 bg-dark dark:bg-accent text-white dark:text-dark rounded-xl font-medium hover:bg-accent dark:hover:bg-white transition-all disabled:opacity-50"
                >
                  {uploadingImage
                    ? 'Uploading image...'
                    : saving
                      ? 'Saving...'
                      : editMode
                        ? 'Update Service'
                        : 'Save Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-[#1B1714] rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-white/10 flex justify-between items-center bg-gray-50/50 dark:bg-[#161311]">
          <h3 className="text-lg font-bold text-dark dark:text-[#F5EFE6] hidden md:block">
            Services Directory ({services.length})
          </h3>
          <div className="relative w-full md:w-auto">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#8E857B]"
              size={18}
            />
            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 pr-4 py-2.5 bg-white dark:bg-[#241F1B] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl text-sm focus:outline-none focus:border-accent w-full md:w-72"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 dark:bg-[#161311] text-gray-500 dark:text-[#A9A197] font-bold uppercase tracking-wider text-xs border-b border-gray-100 dark:border-white/10">
              <tr>
                <th className="px-6 py-4 pl-8">Service</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Order</th>
                <th className="px-6 py-4 pr-8 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-0">
                    <SkeletonLoader rows={5} columns={5} />
                  </td>
                </tr>
              ) : filteredServices.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-gray-500 dark:text-[#A9A197]"
                  >
                    No services found.
                  </td>
                </tr>
              ) : (
                filteredServices.map((svc) => {
                  const Icon = iconMap[svc.iconName] || Sofa;
                  return (
                    <tr
                      key={svc._id || svc.id}
                      className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-6 py-4 pl-8">
                        <div className="flex items-center gap-3">
                          {svc.image ? (
                            <img
                              src={svc.image}
                              alt={svc.title}
                              className="w-12 h-12 rounded-xl object-cover border border-gray-100 dark:border-white/10 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-[#241F1B] flex items-center justify-center text-accent shrink-0">
                              <Icon size={20} />
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-dark dark:text-[#F5EFE6]">
                              {svc.title}
                            </div>
                            <div className="text-xs text-gray-400 dark:text-[#8E857B]">
                              {svc.quoteInterest || 'Interior Design'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-gray-600 dark:text-[#A9A197]">
                        {svc.shortDescription}
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-[#D4CCC2]">
                        {Array.isArray(svc.items) ? svc.items.length : 0} items
                      </td>
                      <td className="px-6 py-4 text-gray-500 dark:text-[#A9A197]">
                        #{svc.order ?? 0}
                      </td>
                      <td className="px-6 py-4 pr-8 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(svc)}
                            className="p-2 text-gray-400 hover:text-primary dark:hover:text-accent hover:bg-primary/10 dark:hover:bg-accent/15 rounded-full transition-all"
                            title="Edit Service"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => confirmDelete(svc)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-full transition-all"
                            title="Delete Service"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={executeDelete}
        title="Delete Service"
        message="Are you sure you want to remove this service? It will be removed from the public services page and quote dropdown."
        confirmText="Delete Service"
      />
    </div>
  );
};

export default ManageServices;
