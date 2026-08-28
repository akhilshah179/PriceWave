import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Check, Trash2, Edit3, Home, Briefcase, Tag } from 'lucide-react';
import { addressService } from '../services/api';
import toast from 'react-hot-toast';

const AddressManager = ({ selectedAddressId, onSelectAddress }) => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address_line: '',
    address_line_2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'United States',
    address_type: 'Home',
    is_default: false
  });

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const data = await addressService.getAddresses();
      setAddresses(data || []);
      if (data && data.length > 0 && !selectedAddressId) {
        const defaultAddr = data.find(a => a.is_default) || data[0];
        onSelectAddress(defaultAddr);
      }
    } catch (err) {
      toast.error('Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    try {
      const newAddr = await addressService.addAddress(formData);
      toast.success('New delivery address saved');
      setShowAddModal(false);
      setFormData({
        name: '', phone: '', address_line: '', address_line_2: '',
        city: '', state: '', pincode: '', country: 'United States',
        address_type: 'Home', is_default: false
      });
      const updatedList = await addressService.getAddresses();
      setAddresses(updatedList);
      onSelectAddress(newAddr);
    } catch (err) {
      toast.error('Failed to save address');
    }
  };

  const handleDeleteAddress = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this saved address?')) return;
    try {
      await addressService.deleteAddress(id);
      toast.success('Address removed');
      const updatedList = await addressService.getAddresses();
      setAddresses(updatedList);
      if (selectedAddressId === id && updatedList.length > 0) {
        onSelectAddress(updatedList[0]);
      }
    } catch {
      toast.error('Could not delete address');
    }
  };

  return (
    <div className="address-manager-component">
      <div className="address-header-row">
        <h3>Select Delivery Address</h3>
        <button
          type="button"
          className="btn-add-address-trigger"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={16} /> Add New Address
        </button>
      </div>

      {loading ? (
        <div className="loading-subtext">Loading saved addresses...</div>
      ) : addresses.length === 0 ? (
        <div className="empty-address-prompt">
          <MapPin size={32} color="#94a3b8" />
          <p>No saved addresses found. Add a shipping address to proceed.</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            + Add Delivery Address
          </button>
        </div>
      ) : (
        <div className="addresses-cards-grid">
          {addresses.map((addr) => {
            const isSelected = selectedAddressId === addr.id;

            return (
              <div
                key={addr.id}
                className={`address-card ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectAddress(addr)}
              >
                <div className="addr-top-row">
                  <div className="addr-badge-group">
                    <span className="addr-type-pill">
                      {addr.address_type === 'Work' ? <Briefcase size={12} /> : <Home size={12} />}
                      {addr.address_type || 'Home'}
                    </span>
                    {addr.is_default && <span className="default-pill">Default</span>}
                  </div>

                  <div className="addr-actions-right">
                    {isSelected && <span className="selected-check-badge"><Check size={14} /> Selected</span>}
                    <button
                      type="button"
                      className="btn-delete-addr"
                      title="Delete address"
                      onClick={(e) => handleDeleteAddress(e, addr.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="addr-body-text">
                  <strong className="addr-name">{addr.name}</strong>
                  <span className="addr-phone">Phone: {addr.phone}</span>
                  <p className="addr-lines">
                    {addr.address_line}
                    {addr.address_line_2 ? `, ${addr.address_line_2}` : ''}
                    <br />
                    {addr.city}, {addr.state} {addr.pincode}
                    <br />
                    {addr.country || 'United States'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add New Address Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-card modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Delivery Address</h3>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateAddress}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      className="input"
                      required
                      placeholder="e.g. John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      className="input"
                      required
                      placeholder="e.g. +1 555-0199"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Address Line 1 (Street Address) *</label>
                  <input
                    type="text"
                    className="input"
                    required
                    placeholder="e.g. 123 Fifth Avenue"
                    value={formData.address_line}
                    onChange={(e) => setFormData({ ...formData, address_line: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Address Line 2 (Apt, Suite, Unit - Optional)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Apt 4B"
                    value={formData.address_line_2}
                    onChange={(e) => setFormData({ ...formData, address_line_2: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      className="input"
                      required
                      placeholder="New York"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>State / Province *</label>
                    <input
                      type="text"
                      className="input"
                      required
                      placeholder="NY"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Postal / Zip Code *</label>
                    <input
                      type="text"
                      className="input"
                      required
                      placeholder="10001"
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      className="input"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Address Type</label>
                    <select
                      className="input"
                      value={formData.address_type}
                      onChange={(e) => setFormData({ ...formData, address_type: e.target.value })}
                    >
                      <option value="Home">Home (7 AM - 9 PM Delivery)</option>
                      <option value="Work">Work (10 AM - 5 PM Delivery)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    id="chk_default"
                    checked={formData.is_default}
                    onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                  />
                  <label htmlFor="chk_default" style={{ margin: 0, cursor: 'pointer' }}>Make this my default delivery address</label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Delivery Address</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressManager;
