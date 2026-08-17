import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('listings'); // listings, wishlist, inquiries
  const [myListings, setMyListings] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        
        if (activeTab === 'listings') {
          const { data } = await axios.get('/api/listings/my/listings', config);
          setMyListings(data);
        } else if (activeTab === 'wishlist') {
          const { data } = await axios.get('/api/users/wishlist', config);
          setWishlist(data);
        } else if (activeTab === 'inquiries') {
          const { data } = await axios.get('/api/inquiries', config);
          setInquiries(data);
        }
      } catch (error) {
        console.error('Error fetching dashboard data', error);
      }
      setLoading(false);
    };

    if (user) {
      fetchData();
    }
  }, [activeTab, user]);

  if (!user) {
    return <div className="text-center py-20 text-xl">Please login to view dashboard.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center space-x-4 border-b border-slate-700 pb-4">
        <div className="h-16 w-16 bg-primary-600 rounded-full flex items-center justify-center text-2xl font-bold">
          {user.name.charAt(0)}
        </div>
        <div>
          <h2 className="text-2xl font-bold">{user.name}</h2>
          <p className="text-slate-400">{user.campus} • {user.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-slate-800">
        <button
          onClick={() => setActiveTab('listings')}
          className={`py-2 px-4 font-semibold transition-colors border-b-2 ${activeTab === 'listings' ? 'border-primary-500 text-primary-400' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          My Listings
        </button>
        <button
          onClick={() => setActiveTab('wishlist')}
          className={`py-2 px-4 font-semibold transition-colors border-b-2 ${activeTab === 'wishlist' ? 'border-primary-500 text-primary-400' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          Wishlist
        </button>
        <button
          onClick={() => setActiveTab('inquiries')}
          className={`py-2 px-4 font-semibold transition-colors border-b-2 ${activeTab === 'inquiries' ? 'border-primary-500 text-primary-400' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
          Inquiries & Offers
        </button>
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500"></div>
          </div>
        ) : (
          <>
            {activeTab === 'listings' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myListings.length === 0 ? <p className="text-slate-400">You have no listings.</p> : null}
                {myListings.map(listing => (
                  <Link to={`/listing/${listing._id}`} key={listing._id} className="card p-4 space-y-2">
                    <div className="font-semibold">{listing.title}</div>
                    <div className="text-primary-400 font-bold">${listing.price}</div>
                    <div className="text-sm text-slate-400">Status: {listing.status}</div>
                  </Link>
                ))}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.length === 0 ? <p className="text-slate-400">Your wishlist is empty.</p> : null}
                {wishlist.map(listing => (
                  <Link to={`/listing/${listing._id}`} key={listing._id} className="card p-4 space-y-2">
                    <div className="font-semibold">{listing.title}</div>
                    <div className="text-primary-400 font-bold">${listing.price}</div>
                  </Link>
                ))}
              </div>
            )}

            {activeTab === 'inquiries' && (
              <div className="space-y-4">
                {inquiries.length === 0 ? <p className="text-slate-400">No inquiries found.</p> : null}
                {inquiries.map(inquiry => (
                  <div key={inquiry._id} className="card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h4 className="font-bold">{inquiry.listing.title}</h4>
                      <p className="text-sm text-slate-400 mt-1">From: {inquiry.sender.name} ({inquiry.sender.campus})</p>
                      <p className="mt-2 text-slate-300">"{inquiry.message}"</p>
                      {inquiry.offerAmount && (
                        <div className="mt-2 text-primary-400 font-semibold">
                          Offer: ${inquiry.offerAmount}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold 
                        ${inquiry.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-400' : 
                          inquiry.status === 'Accepted' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {inquiry.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
