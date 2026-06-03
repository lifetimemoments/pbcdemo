import React, { useState, useEffect } from 'react';
import { BouncyCastle, CastleStatus } from '../types';
import { DatabaseService } from '../services/tursoService';
import { ImageUpload } from './ImageUpload';
import { Castle, Edit, Trash2, Plus, Search, Filter, Eye, EyeOff } from 'lucide-react';

const AdminProductsSection: React.FC = () => {
  const [castles, setCastles] = useState<BouncyCastle[]>([]);
  const [filteredCastles, setFilteredCastles] = useState<BouncyCastle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CastleStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showInactive, setShowInactive] = useState(true);
  const [selectedCastle, setSelectedCastle] = useState<BouncyCastle | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editImageFileId, setEditImageFileId] = useState('');
  const [addImageUrl, setAddImageUrl] = useState('');
  const [addImageFileId, setAddImageFileId] = useState('');

  useEffect(() => {
    loadCastles();
  }, []);

  useEffect(() => {
    filterCastles();
  }, [castles, searchTerm, statusFilter, categoryFilter, showInactive]);

  const loadCastles = async () => {
    try {
      setLoading(true);
      const castlesData = await DatabaseService.getBouncyCastles();
      setCastles(castlesData);
    } catch (error) {
      console.error('Failed to load castles:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCastles = () => {
    let filtered = [...castles];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(castle => 
        castle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        castle.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        castle.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(castle => castle.status === statusFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(castle => castle.category === categoryFilter);
    }

    // Show/hide inactive
    if (!showInactive) {
      filtered = filtered.filter(castle => castle.status !== CastleStatus.Maintenance);
    }

    setFilteredCastles(filtered);
  };

  const getStatusColor = (status: CastleStatus) => {
    switch (status) {
      case CastleStatus.Available: return 'bg-green-100 text-green-800';
      case CastleStatus.Unavailable: return 'bg-gray-100 text-gray-800';
      case CastleStatus.Maintenance: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = Array.from(new Set(castles.map(c => c.category)));

  const handleEditCastle = (castle: BouncyCastle) => {
    setSelectedCastle(castle);
    setEditImageUrl(castle.imageUrl);
    setEditImageFileId(''); // We don't track fileId in the database yet
    setShowEditModal(true);
  };

  const handleDeleteCastle = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this castle?')) {
      try {
        await DatabaseService.deleteBouncyCastle(id);
        await loadCastles();
      } catch (error) {
        console.error('Failed to delete castle:', error);
        alert('Failed to delete castle. Please try again.');
      }
    }
  };

  const handleSaveCastle = async () => {
    if (!selectedCastle) return;

    try {
      // Get form values
      const form = document.querySelector('#edit-castle-form') as HTMLFormElement;
      const formData = new FormData(form);
      
      // Get suitability checkboxes
      const suitability = {
        indoorsOnHardSurface: (document.querySelector('#indoors-hard') as HTMLInputElement)?.checked || false,
        outdoorsOnGrass: (document.querySelector('#outdoors-grass') as HTMLInputElement)?.checked || false,
        outdoorsOnDirtPatch: (document.querySelector('#outdoors-dirt') as HTMLInputElement)?.checked || false,
        outdoorsOnConcrete: (document.querySelector('#outdoors-concrete') as HTMLInputElement)?.checked || false,
        outdoorsOnHardSurface: (document.querySelector('#outdoors-hard-surface') as HTMLInputElement)?.checked || false,
        outdoorsOnTarmac: (document.querySelector('#outdoors-tarmac') as HTMLInputElement)?.checked || false,
        outdoorsUnderCover: (document.querySelector('#outdoors-cover') as HTMLInputElement)?.checked || false,
      };

      // Get additional options
      const isPopular = (document.querySelector('#is-popular') as HTMLInputElement)?.checked || false;
      const isUpsell = (document.querySelector('#is-upsell') as HTMLInputElement)?.checked || false;

      // Update the castle
      await DatabaseService.updateBouncyCastle(selectedCastle.id, {
        name: (formData.get('name') as string) || selectedCastle.name,
        category: (formData.get('category') as string) || selectedCastle.category,
        pricePerHour: Number(formData.get('pricePerHour')) || selectedCastle.pricePerHour,
        size: (formData.get('size') as string) || selectedCastle.size,
        capacity: Number(formData.get('capacity')) || selectedCastle.capacity,
        status: (formData.get('status') as CastleStatus) || selectedCastle.status,
        description: (formData.get('description') as string) || selectedCastle.description,
        imageUrl: editImageUrl || selectedCastle.imageUrl, // Use uploaded image URL
        surfaceSuitability: suitability,
        isPopular: isPopular,
        isUpsell: isUpsell,
      });

      await loadCastles();
      setShowEditModal(false);
      setEditImageUrl('');
      setEditImageFileId('');
    } catch (error) {
      console.error('Failed to save castle:', error);
      alert('Failed to save castle. Please try again.');
    }
  };

  const handleAddCastle = async () => {
    try {
      // Get form values
      const form = document.querySelector('#add-castle-form') as HTMLFormElement;
      const formData = new FormData(form);
      
      // Get suitability checkboxes
      const suitability = {
        indoorsOnHardSurface: (document.querySelector('#add-indoors-hard') as HTMLInputElement)?.checked || false,
        outdoorsOnGrass: (document.querySelector('#add-outdoors-grass') as HTMLInputElement)?.checked || false,
        outdoorsOnDirtPatch: (document.querySelector('#add-outdoors-dirt') as HTMLInputElement)?.checked || false,
        outdoorsOnConcrete: (document.querySelector('#add-outdoors-concrete') as HTMLInputElement)?.checked || false,
        outdoorsOnHardSurface: (document.querySelector('#add-outdoors-hard-surface') as HTMLInputElement)?.checked || false,
        outdoorsOnTarmac: (document.querySelector('#add-outdoors-tarmac') as HTMLInputElement)?.checked || false,
        outdoorsUnderCover: (document.querySelector('#add-outdoors-cover') as HTMLInputElement)?.checked || false,
      };

      // Get additional options
      const isPopular = (document.querySelector('#add-is-popular') as HTMLInputElement)?.checked || false;
      const isUpsell = (document.querySelector('#add-is-upsell') as HTMLInputElement)?.checked || false;

      // Create the castle
      await DatabaseService.createBouncyCastle({
        name: (formData.get('name') as string) || '',
        category: (formData.get('category') as string) || '',
        pricePerHour: Number(formData.get('pricePerHour')) || 0,
        size: (formData.get('size') as string) || '',
        capacity: Number(formData.get('capacity')) || 0,
        status: (formData.get('status') as CastleStatus) || CastleStatus.Available,
        description: (formData.get('description') as string) || '',
        imageUrl: addImageUrl || '', // Use uploaded image URL
        theme: [], // Default empty theme array
        surfaceSuitability: suitability,
        isPopular: isPopular,
        isUpsell: isUpsell,
      });

      await loadCastles();
      setShowAddModal(false);
      setAddImageUrl('');
      setAddImageFileId('');
    } catch (error) {
      console.error('Failed to create castle:', error);
      alert('Failed to create castle. Please try again.');
    }
  };

  const handleToggleStatus = async (castle: BouncyCastle) => {
    const newStatus = castle.status === CastleStatus.Available ? CastleStatus.Maintenance : CastleStatus.Available;
    try {
      await DatabaseService.updateBouncyCastle(castle.id, { status: newStatus });
      await loadCastles();
    } catch (error) {
      console.error('Failed to update castle status:', error);
      alert('Failed to update castle status. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Products & Services</h2>
            <p className="text-gray-600">Manage your bouncy castles and services</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | CastleStatus)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value={CastleStatus.Available}>Available</option>
            <option value={CastleStatus.Unavailable}>Unavailable</option>
            <option value={CastleStatus.Maintenance}>Maintenance</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          {/* Show Inactive Toggle */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowInactive(!showInactive)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                showInactive ? 'bg-gray-100 text-gray-700' : 'bg-gray-200 text-gray-500'
              }`}
            >
              {showInactive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span className="text-sm">Show Inactive</span>
            </button>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Features</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredCastles.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <Castle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No products found</p>
                </td>
              </tr>
            ) : (
              filteredCastles.map((castle) => (
                <tr key={castle.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img
                        src={castle.imageUrl}
                        alt={castle.name}
                        className="w-12 h-12 rounded-lg object-cover mr-4"
                      />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{castle.name}</div>
                        <div className="text-sm text-gray-500">{castle.size} • Capacity: {castle.capacity}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{castle.category}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">£{castle.pricePerHour}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(castle.status)}`}>
                      {castle.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1">
                      {castle.isPopular && (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                          Popular
                        </span>
                      )}
                      {castle.isUpsell && (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">
                          Upsell
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditCastle(castle)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(castle)}
                        className="text-yellow-600 hover:text-yellow-900"
                        title="Toggle Status"
                      >
                        <Filter className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCastle(castle.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Products</p>
              <p className="text-xl font-bold">{castles.length}</p>
            </div>
            <Castle className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Available</p>
              <p className="text-xl font-bold">{castles.filter(c => c.status === CastleStatus.Available).length}</p>
            </div>
            <div className="w-8 h-8 bg-green-500 rounded-full"></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Rented Out</p>
              <p className="text-xl font-bold">{castles.filter(c => c.status === CastleStatus.Rented).length}</p>
            </div>
            <div className="w-8 h-8 bg-yellow-500 rounded-full"></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Maintenance</p>
              <p className="text-xl font-bold">{castles.filter(c => c.status === CastleStatus.Maintenance).length}</p>
            </div>
            <div className="w-8 h-8 bg-red-500 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && selectedCastle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <form id="edit-castle-form" className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Edit Product</h3>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Filter className="w-5 h-5" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={selectedCastle.name}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    name="category"
                    defaultValue={selectedCastle.category}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price per Hour</label>
                  <input
                    type="number"
                    name="pricePerHour"
                    defaultValue={selectedCastle.pricePerHour}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Size</label>
                  <input
                    type="text"
                    name="size"
                    defaultValue={selectedCastle.size}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                  <input
                    type="number"
                    name="capacity"
                    defaultValue={selectedCastle.capacity}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    name="status"
                    defaultValue={selectedCastle.status}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={CastleStatus.Available}>Available</option>
                    <option value={CastleStatus.Unavailable}>Unavailable</option>
                    <option value={CastleStatus.Maintenance}>Maintenance</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    defaultValue={selectedCastle.description}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Image</label>
                  <ImageUpload
                    onImageUploaded={(url, fileId) => {
                      setEditImageUrl(url);
                      setEditImageFileId(fileId);
                    }}
                    currentImageUrl={editImageUrl}
                    currentFileId={editImageFileId}
                    placeholder="Upload product image"
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Additional Options */}
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Additional Options</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="is-popular"
                      defaultChecked={selectedCastle.isPopular}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Mark as Popular (shows "Popular" banner)</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="is-upsell"
                      defaultChecked={selectedCastle.isUpsell}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Mark as Upsell (shows in contact form)</span>
                  </label>
                </div>
              </div>

              {/* Suitability Section */}
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Suitability</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="indoors-hard"
                      defaultChecked={selectedCastle.surfaceSuitability.indoorsOnHardSurface}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Indoors on hard surface</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="outdoors-grass"
                      defaultChecked={selectedCastle.surfaceSuitability.outdoorsOnGrass}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on grass</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="outdoors-dirt"
                      defaultChecked={selectedCastle.surfaceSuitability.outdoorsOnDirtPatch}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on dirt patch</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="outdoors-concrete"
                      defaultChecked={selectedCastle.surfaceSuitability.outdoorsOnConcrete}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on concrete</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="outdoors-hard-surface"
                      defaultChecked={selectedCastle.surfaceSuitability.outdoorsOnHardSurface}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on hard surface</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="outdoors-tarmac"
                      defaultChecked={selectedCastle.surfaceSuitability.outdoorsOnTarmac}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on tarmac</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="outdoors-cover"
                      defaultChecked={selectedCastle.surfaceSuitability.outdoorsUnderCover}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors under cover</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-2 mt-6">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveCastle}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <form id="add-castle-form" className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Add New Product</h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Filter className="w-5 h-5" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <input
                    type="text"
                    name="category"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price per Hour *</label>
                  <input
                    type="number"
                    name="pricePerHour"
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Size *</label>
                  <input
                    type="text"
                    name="size"
                    required
                    placeholder="e.g., 15ft x 15ft"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Capacity *</label>
                  <input
                    type="number"
                    name="capacity"
                    required
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    name="status"
                    defaultValue={CastleStatus.Available}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={CastleStatus.Available}>Available</option>
                    <option value={CastleStatus.Unavailable}>Unavailable</option>
                    <option value={CastleStatus.Maintenance}>Maintenance</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea
                    name="description"
                    required
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Image *</label>
                  <ImageUpload
                    onImageUploaded={(url, fileId) => {
                      setAddImageUrl(url);
                      setAddImageFileId(fileId);
                    }}
                    currentImageUrl={addImageUrl}
                    currentFileId={addImageFileId}
                    placeholder="Upload product image"
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Additional Options */}
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Additional Options</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-is-popular"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Mark as Popular (shows "Popular" banner)</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-is-upsell"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Mark as Upsell (shows in contact form)</span>
                  </label>
                </div>
              </div>

              {/* Suitability Section */}
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Suitability</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-indoors-hard"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Indoors on hard surface</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-outdoors-grass"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on grass</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-outdoors-dirt"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on dirt patch</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-outdoors-concrete"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on concrete</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-outdoors-hard-surface"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on hard surface</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-outdoors-tarmac"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors on tarmac</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="add-outdoors-cover"
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Outdoors under cover</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-2 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCastle}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsSection;
