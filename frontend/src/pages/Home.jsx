import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, Tag } from 'lucide-react';

const Home = () => {
  const [listings, setListings] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchListings = async () => {
    setLoading(true);
    try {
      let query = `/api/listings?pageNumber=${page}`;
      if (keyword) query += `&keyword=${keyword}`;
      if (category) query += `&category=${category}`;
      
      const { data } = await axios.get(query);
      setListings(data.listings);
      setPages(data.pages);
    } catch (error) {
      console.error('Failed to fetch listings', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchListings();
  }, [page, category]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchListings();
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="text-center space-y-4 py-12">
        <h1 className="text-5xl font-bold tracking-tight">
          Find what you need. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">Swap on Campus.</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          The ultimate marketplace for students. Buy, sell, or trade textbooks, electronics, and skills within your campus community.
        </p>
      </section>

      {/* Search and Filter */}
      <section className="bg-surface p-4 rounded-xl border border-slate-700/50 shadow-lg flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search listings..."
              className="input-field pl-10"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary">Search</button>
        </form>
        
        <div className="flex gap-2 items-center border-l border-slate-700 pl-4">
          <Filter className="text-slate-400" size={20} />
          <select
            className="input-field bg-slate-800"
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          >
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Books">Books</option>
            <option value="Dorm Gear">Dorm Gear</option>
            <option value="Skill Exchange">Skill Exchange</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </section>

      {/* Listings Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p className="text-xl">No listings found.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map((listing) => (
              <Link to={`/listing/${listing._id}`} key={listing._id} className="card group">
                <div className="h-48 bg-slate-800 overflow-hidden relative">
                  {listing.images && listing.images.length > 0 ? (
                    <img 
                      src={listing.images[0].startsWith('http') ? listing.images[0] : `${import.meta.env.VITE_API_BASE_URL || ''}${listing.images[0]}`} 
                      alt={listing.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-800 text-slate-500">
                      No Image
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur px-2 py-1 rounded text-xs font-semibold text-primary-400 border border-slate-700">
                    {listing.condition}
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary-400 transition-colors">{listing.title}</h3>
                  </div>
                  <p className="text-2xl font-bold text-white">${listing.price}</p>
                  <div className="flex items-center text-slate-400 text-sm gap-1">
                    <Tag size={14} />
                    <span>{listing.category}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {[...Array(pages).keys()].map(x => (
                <button
                  key={x + 1}
                  onClick={() => setPage(x + 1)}
                  className={`w-10 h-10 rounded-lg font-semibold ${page === x + 1 ? 'bg-primary-600 text-white' : 'bg-surface text-slate-300 hover:bg-slate-700'}`}
                >
                  {x + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
