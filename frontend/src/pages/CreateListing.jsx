import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const CreateListing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [condition, setCondition] = useState('New');
  const [images, setImages] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('category', category);
      formData.append('condition', condition);
      
      if (images) {
        for (let i = 0; i < images.length; i++) {
          formData.append('images', images[i]);
        }
      }

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${user.token}`
        }
      };

      await axios.post('/api/listings', formData, config);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create listing');
    }
    setLoading(false);
  };

  if (!user) {
    return <div className="text-center py-20 text-xl">Please login to create a listing.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold">Create a New Listing</h2>
      
      {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg">{error}</div>}

      <form onSubmit={submitHandler} className="card p-6 space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-300">Title</label>
          <input type="text" required className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Calculus Textbook 8th Edition" />
        </div>
        
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-300">Description</label>
          <textarea required className="input-field h-32" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your item..."></textarea>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-300">Price ($)</label>
            <input type="number" required min="0" step="0.01" className="input-field" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
          </div>
          
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-300">Category</label>
            <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Electronics">Electronics</option>
              <option value="Books">Books</option>
              <option value="Dorm Gear">Dorm Gear</option>
              <option value="Skill Exchange">Skill Exchange</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-300">Condition</label>
            <select className="input-field" value={condition} onChange={(e) => setCondition(e.target.value)}>
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Used">Used</option>
            </select>
          </div>
          
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-300">Images (Max 5)</label>
            <input type="file" multiple accept="image/*" className="input-field bg-slate-700/50" onChange={(e) => setImages(e.target.files)} />
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Post Listing'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateListing;
