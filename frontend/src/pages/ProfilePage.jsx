import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Phone, Lock, Plus, Trash2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isValidIndianPhone, isValidPIN } from '../utils/formatters';

const ProfilePage = () => {
  const { user, updateProfile, addAddress, deleteAddress, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  // Profile Form
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [newPassword, setNewPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState(null);

  // Address Form Modal
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressData, setAddressData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    houseNumber: '',
    street: '',
    landmark: '',
    city: '',
    state: 'Karnataka',
    pinCode: '',
    isDefault: false
  });
  const [addressError, setAddressError] = useState('');

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    const payload = { name, phone };
    if (newPassword.trim()) {
      payload.password = newPassword;
    }
    const res = await updateProfile(payload);
    if (res.success) {
      setProfileMsg({ type: 'success', text: 'Profile updated successfully' });
      setNewPassword('');
    } else {
      setProfileMsg({ type: 'error', text: res.message });
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddressError('');
    if (!isValidIndianPhone(addressData.phone)) {
      setAddressError('Please enter a valid 10-digit Indian phone number');
      return;
    }
    if (!isValidPIN(addressData.pinCode)) {
      setAddressError('Please enter a valid 6-digit PIN code');
      return;
    }

    const res = await addAddress(addressData);
    if (res.success) {
      setShowAddressModal(false);
      setAddressData({
        name: user?.name || '',
        phone: user?.phone || '',
        houseNumber: '',
        street: '',
        landmark: '',
        city: '',
        state: 'Karnataka',
        pinCode: '',
        isDefault: false
      });
    } else {
      setAddressError(res.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
            Customer Account & Profile
          </h1>
          <p className="text-xs text-gray-500">Manage your contact information and saved delivery addresses</p>
        </div>
        {isAdmin && (
          <span className="px-3 py-1 bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 rounded-full text-xs font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Admin Account
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left: Profile Info Form */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-gray-700">
            <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 font-extrabold flex items-center justify-center text-lg">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">{user.name}</h3>
              <p className="text-xs text-gray-400">{user.email}</p>
            </div>
          </div>

          {profileMsg && (
            <p
              className={`text-xs font-semibold p-2.5 rounded-xl ${
                profileMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-violet-50 text-violet-700'
              }`}
            >
              {profileMsg.text}
            </p>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Change Password (Leave blank to keep current)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-md shadow-violet-600/20"
            >
              Update Profile Details
            </button>
          </form>

          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-semibold"
          >
            Sign Out
          </button>
        </div>

        {/* Right: Saved Delivery Addresses */}
        <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-violet-600" /> Saved Delivery Addresses
            </h3>
            <button
              onClick={() => setShowAddressModal(true)}
              className="px-3 py-1.5 bg-violet-50 hover:bg-violet-100 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300 rounded-xl text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Address
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {user.addresses && user.addresses.length > 0 ? (
              user.addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="p-4 rounded-2xl border border-gray-100 dark:border-gray-700/60 bg-gray-50/60 dark:bg-gray-900/40 relative flex flex-col justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-900 dark:text-white">{addr.name}</span>
                      {addr.isDefault && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300">
                      {addr.houseNumber}, {addr.street}
                    </p>
                    {addr.landmark && <p className="text-gray-400 text-[11px]">Near: {addr.landmark}</p>}
                    <p className="font-semibold text-gray-800 dark:text-gray-200">
                      {addr.city}, {addr.state} - {addr.pinCode}
                    </p>
                    <p className="text-gray-500 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {addr.phone}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-200/60 dark:border-gray-800 mt-3 flex justify-end">
                    <button
                      onClick={() => deleteAddress(addr._id)}
                      className="text-xs text-violet-600 hover:text-violet-700 font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 py-4 col-span-2 text-center">
                No delivery addresses saved yet. Click "Add New Address" above.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-xl border border-gray-100 dark:border-gray-800">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Add Delivery Address</h3>
            
            {addressError && (
              <p className="text-xs font-semibold text-violet-600 bg-violet-50 p-2 rounded-lg">{addressError}</p>
            )}

            <form onSubmit={handleAddAddress} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={addressData.name}
                    onChange={(e) => setAddressData({ ...addressData, name: e.target.value })}
                    className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    maxLength="10"
                    value={addressData.phone}
                    onChange={(e) => setAddressData({ ...addressData, phone: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">House / Flat No. *</label>
                <input
                  type="text"
                  required
                  value={addressData.houseNumber}
                  onChange={(e) => setAddressData({ ...addressData, houseNumber: e.target.value })}
                  className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Street / Area *</label>
                <input
                  type="text"
                  required
                  value={addressData.street}
                  onChange={(e) => setAddressData({ ...addressData, street: e.target.value })}
                  className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={addressData.city}
                    onChange={(e) => setAddressData({ ...addressData, city: e.target.value })}
                    className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={addressData.state}
                    onChange={(e) => setAddressData({ ...addressData, state: e.target.value })}
                    className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    maxLength="6"
                    value={addressData.pinCode}
                    onChange={(e) => setAddressData({ ...addressData, pinCode: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-violet-600 text-white rounded-xl text-xs font-bold"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
