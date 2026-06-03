import React, { useState, useEffect } from 'react';
import { Package, Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import tursoClient from '../services/databaseService';

interface PackageData {
  id?: number;
  name: string;
  description: string;
  price: string;
  highlight: string;
  includes: string[];
  active: boolean;
}

const AdminPackages: React.FC = () => {
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [editingPackage, setEditingPackage] = useState<PackageData | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newIncludeItem, setNewIncludeItem] = useState('');

  const emptyPackage: PackageData = {
    name: '',
    description: '',
    price: '',
    highlight: '',
    includes: [],
    active: true
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const result = await tursoClient.execute('SELECT * FROM packages ORDER BY id');
      setPackages(result.rows.map(row => ({
        id: row.id as number,
        name: row.name as string,
        description: row.description as string,
        price: row.price as string,
        highlight: row.highlight as string,
        includes: JSON.parse(row.includes as string),
        active: Boolean(row.active)
      })));
    } catch (error) {
      console.error('Error fetching packages:', error);
      // Fallback to default packages if database fails
      setPackages([
        {
          id: 1,
          name: 'Party Starter Bundle',
          description: 'Perfect for back garden birthdays with everything you need to keep the kids smiling.',
          price: '£145',
          highlight: 'Most booked',
          includes: ['12ft x 15ft Celebration Castle', 'Giant Garden Games add-on', 'Set up & pack down included'],
          active: true
        },
        {
          id: 2,
          name: 'Mega Celebration Combo',
          description: 'Slide, bounce, and play with a combo castle plus fun extras for all-day excitement.',
          price: '£195',
          highlight: 'Best value',
          includes: ['Princess Slide Combo or Superhero Slide Combo', 'Bubble machine hire', 'Bluetooth party speaker'],
          active: true
        },
        {
          id: 3,
          name: 'Ultimate Garden Party',
          description: 'Transform your space into a mini-festival with extras for guests of every age.',
          price: '£285',
          highlight: 'All-in experience',
          includes: ['Disco Dome or Luxury Hot Tub', 'Adult Sumo Suits', 'Evening collection upgrade'],
          active: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const savePackage = async (pkg: PackageData) => {
    try {
      if (pkg.id) {
        // Update existing package
        await tursoClient.execute({
          sql: 'UPDATE packages SET name = ?, description = ?, price = ?, highlight = ?, includes = ?, active = ? WHERE id = ?',
          args: [pkg.name, pkg.description, pkg.price, pkg.highlight, JSON.stringify(pkg.includes), pkg.active ? 1 : 0, pkg.id]
        });
      } else {
        // Insert new package
        await tursoClient.execute({
          sql: 'INSERT INTO packages (name, description, price, highlight, includes, active) VALUES (?, ?, ?, ?, ?, ?)',
          args: [pkg.name, pkg.description, pkg.price, pkg.highlight, JSON.stringify(pkg.includes), pkg.active ? 1 : 0]
        });
      }
      await fetchPackages();
      setEditingPackage(null);
      setIsAddingNew(false);
    } catch (error) {
      console.error('Error saving package:', error);
      alert('Error saving package. Please try again.');
    }
  };

  const deletePackage = async (id: number) => {
    if (!confirm('Are you sure you want to delete this package?')) return;
    
    try {
      await tursoClient.execute('DELETE FROM packages WHERE id = ?', [id]);
      await fetchPackages();
    } catch (error) {
      console.error('Error deleting package:', error);
      alert('Error deleting package. Please try again.');
    }
  };

  const addIncludeItem = (pkg: PackageData) => {
    if (newIncludeItem.trim()) {
      const updatedPackage = {
        ...pkg,
        includes: [...pkg.includes, newIncludeItem.trim()]
      };
      setEditingPackage(updatedPackage);
      setNewIncludeItem('');
    }
  };

  const removeIncludeItem = (pkg: PackageData, index: number) => {
    const updatedPackage = {
      ...pkg,
      includes: pkg.includes.filter((_, i) => i !== index)
    };
    setEditingPackage(updatedPackage);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Packages Management</h1>
          <p className="text-gray-600 mt-1">Manage your party packages and bundles</p>
        </div>
        <button
          onClick={() => {
            setEditingPackage(emptyPackage);
            setIsAddingNew(true);
          }}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Package</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <div key={pkg.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{pkg.name}</h3>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                    pkg.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {pkg.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setEditingPackage(pkg)}
                    className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => pkg.id && deletePackage(pkg.id)}
                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-gray-600 text-sm mb-4">{pkg.description}</p>
              
              <div className="mb-4">
                <span className="text-2xl font-bold text-gray-900">{pkg.price}</span>
                <span className="ml-2 text-xs text-gray-500 uppercase tracking-wider">per package</span>
              </div>

              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-gradient-to-r from-pink-500 to-yellow-500 text-white text-xs font-semibold rounded-full">
                  {pkg.highlight}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Includes:</h4>
                <ul className="space-y-1">
                  {pkg.includes.map((item, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-start">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingPackage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {isAddingNew ? 'Add New Package' : 'Edit Package'}
                </h2>
                <button
                  onClick={() => {
                    setEditingPackage(null);
                    setIsAddingNew(false);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Package Name</label>
                  <input
                    type="text"
                    value={editingPackage.name}
                    onChange={(e) => setEditingPackage({...editingPackage, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Party Starter Bundle"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={editingPackage.description}
                    onChange={(e) => setEditingPackage({...editingPackage, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Describe what this package includes"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input
                    type="text"
                    value={editingPackage.price}
                    onChange={(e) => setEditingPackage({...editingPackage, price: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., £145"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Highlight Badge</label>
                  <input
                    type="text"
                    value={editingPackage.highlight}
                    onChange={(e) => setEditingPackage({...editingPackage, highlight: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Most booked, Best value"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={editingPackage.active ? 'active' : 'inactive'}
                    onChange={(e) => setEditingPackage({...editingPackage, active: e.target.value === 'active'})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">What's Included</label>
                  <div className="space-y-2">
                    {editingPackage.includes.map((item, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <span className="flex-1 text-sm text-gray-600">{item}</span>
                        <button
                          onClick={() => removeIncludeItem(editingPackage, index)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={newIncludeItem}
                        onChange={(e) => setNewIncludeItem(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addIncludeItem(editingPackage)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Add new item"
                      />
                      <button
                        onClick={() => addIncludeItem(editingPackage)}
                        className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setEditingPackage(null);
                    setIsAddingNew(false);
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => savePackage(editingPackage)}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Package</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPackages;
