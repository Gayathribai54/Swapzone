import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Heart, CheckCircle2 } from 'lucide-react';

const ListingDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [offerAmount, setOfferAmount] = useState('');
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const { data } = await axios.get(`/api/listings/${id}`);
        setListing(data);
      } catch (error) {
        console.error('Error fetching listing', error);
      }
      setLoading(false);
    };

    const checkWishlist = async () => {
      if (user) {
        try {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          const { data } = await axios.get('/api/users/wishlist', config);
          if (data.find(item => item._id === id)) {
            setInWishlist(true);
          }
        } catch (error) {
          console.error('Error checking wishlist', error);
        }
      }
    };

    fetchListing();
    checkWishlist();
  }, [id, user]);

  const handleInquiry = async (e) => {
    e.preventDefault();
    if (!user) return alert('Please login to send an inquiry.');
    
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('/api/inquiries', {
        listingId: listing._id,
        message,
        offerAmount: offerAmount ? Number(offerAmount) : null
      }, config);
      
      setInquirySuccess(true);
      setMessage('');
      setOfferAmount('');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send inquiry');
    }
  };

  const toggleWishlist = async () => {
    if (!user) return alert('Please login to manage wishlist.');
    
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      if (inWishlist) {
        await axios.delete(`/api/users/wishlist/${listing._id}`, config);
        setInWishlist(false);
      } else {
        await axios.post(`/api/users/wishlist/${listing._id}`, {}, config);
        setInWishlist(true);
      }
    } catch (error) {
      console.error('Error toggling wishlist', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!listing) {
    return <div className="text-center py-20 text-xl text-slate-400">Listing not found.</div>;
  }

  const isOwner = user && user._id === listing.seller._id;

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Left Column: Images */}
      <div className="space-y-4">
        <div className="card aspect-square overflow-hidden bg-slate-800 flex items-center justify-center">
          {listing.images && listing.images.length > 0 ? (
            <img 
              src={listing.images[0].startsWith('http') ? listing.images[0] : `${import.meta.env.VITE_API_BASE_URL || ''}${listing.images[0]}`} 
              alt={listing.title} 
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-slate-500 text-lg">No image available</span>
          )}
        </div>
        {/* Thumbnails could go here if multiple images */}
      </div>

      {/* Right Column: Details & Actions */}
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-start">
            <h1 className="text-3xl font-bold text-white">{listing.title}</h1>
            {!isOwner && (
              <button 
                onClick={toggleWishlist} 
                className={`p-2 rounded-full border transition-colors ${inWishlist ? 'bg-red-500/20 text-red-500 border-red-500/50' : 'bg-surface text-slate-400 border-slate-700 hover:text-white'}`}
                title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                <Heart fill={inWishlist ? "currentColor" : "none"} size={24} />
              </button>
            )}
          </div>
          <div className="text-4xl font-extrabold text-primary-400 mt-2">${listing.price}</div>
        </div>

        <div className="flex gap-4">
          <span className="bg-slate-800 px-3 py-1 rounded-full text-sm font-medium border border-slate-700">Category: {listing.category}</span>
          <span className="bg-slate-800 px-3 py-1 rounded-full text-sm font-medium border border-slate-700">Condition: {listing.condition}</span>
          <span className="bg-slate-800 px-3 py-1 rounded-full text-sm font-medium border border-slate-700">Status: {listing.status}</span>
        </div>

        <div className="card p-4 space-y-2">
          <h3 className="font-semibold text-lg border-b border-slate-700 pb-2">Description</h3>
          <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{listing.description}</p>
        </div>

        <div className="card p-4 space-y-2 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg text-slate-200">Seller</h3>
            <p className="font-medium">{listing.seller.name}</p>
            <p className="text-sm text-slate-400">{listing.seller.campus}</p>
          </div>
          <div className="text-right">
            <div className="text-yellow-400 font-bold">★ {listing.seller.rating || 0}</div>
            <div className="text-xs text-slate-400">{listing.seller.numReviews} reviews</div>
          </div>
        </div>

        {/* Inquiry Form */}
        {!isOwner && listing.status === 'Active' && (
          <div className="card p-6 space-y-4">
            <h3 className="font-bold text-xl flex items-center gap-2">
              <MessageSquare size={20} />
              Contact Seller
            </h3>
            
            {inquirySuccess ? (
              <div className="bg-green-500/20 border border-green-500/50 text-green-400 p-4 rounded-lg flex items-center gap-2">
                <CheckCircle2 size={20} />
                Your message has been sent successfully!
              </div>
            ) : (
              <form onSubmit={handleInquiry} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-300">Message</label>
                  <textarea 
                    required 
                    className="input-field h-24" 
                    placeholder="Hi, is this still available?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  ></textarea>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-300">Make an Offer ($) (Optional)</label>
                  <input 
                    type="number" 
                    min="0" 
                    step="0.01" 
                    className="input-field" 
                    placeholder="Your offer amount"
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary w-full">Send Message</button>
              </form>
            )}
          </div>
        )}

        {!user && (
          <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-lg text-center">
            <Link to="/login" className="text-blue-400 font-semibold hover:underline">Login</Link> to contact the seller or add to wishlist.
          </div>
        )}
      </div>
    </div>
  );
};

export default ListingDetail;
