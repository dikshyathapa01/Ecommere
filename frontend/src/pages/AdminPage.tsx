import { useEffect, useMemo, useState } from 'react'
import { BarChart3, Edit3, Package, Plus, Search, ShoppingBag, Trash2, Users, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { adminApi, type AdminStats, type AdminUser, type Product } from '../api'
import { useAuth } from '../store'

type Variant = { color: string; size: string; stock: number }
type ProductDraft = {
  name: string
  price: number
  description: string
  brand: string
  category: Product['category']
  variant: Variant[]
  imageIds: string[]
  images: File[]
}

export default function AdminPage() {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'products' | 'users'>('products')
  const [editing, setEditing] = useState<Product | null>(null)
  const [draft, setDraft] = useState<ProductDraft | null>(null)
  const [saving, setSaving] = useState(false)
  const [userSearch, setUserSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all')

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true, state: { from: { pathname: '/admin' } } })
      return
    }
    if (user?.role !== 'admin') {
      navigate('/', { replace: true })
      return
    }

    Promise.all([adminApi.stats(), adminApi.products(), adminApi.users()])
      .then(([statsResponse, productsResponse, usersResponse]) => {
        setStats(statsResponse.data)
        setProducts(productsResponse.data)
        setUsers(usersResponse.data)
      })
      .catch(() => toast.error('Could not load admin dashboard'))
      .finally(() => setLoading(false))
  }, [isAuthenticated, navigate, user?.role])

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase()
    return users.filter((account) =>
      (roleFilter === 'all' || account.role === roleFilter) &&
      (!query || account.name.toLowerCase().includes(query) || account.email.toLowerCase().includes(query)),
    )
  }, [users, userSearch, roleFilter])

  function openEditor(product: Product) {
    setEditing(product)
    setDraft({
      name: product.name,
      price: Number(product.price),
      description: product.description,
      brand: product.brand,
      category: product.category,
      variant: product.variant?.length
        ? product.variant.map((variant) => ({
            color: variant.color,
            size: variant.size === 'One Size' ? '' : (variant.size || ''),
            stock: Number(variant.stock || 0),
          }))
        : [{ color: 'Default', size: '', stock: 0 }],
      imageIds: product.imageIds || [],
      images: [],
    })
  }

  async function saveProduct(event: React.FormEvent) {
    event.preventDefault()
    if (!editing || !draft) return
    if (draft.variant.some((variant) =>
      !variant.color.trim() ||
      !Number.isInteger(variant.stock) ||
      variant.stock < 0,
    )) {
      toast.error('Complete variant details and enter a valid stock quantity')
      return
    }
    setSaving(true)
    try {
      const { imageIds: _imageIds, ...savedDraft } = draft
      const response = await adminApi.updateProduct(editing.id, savedDraft)
      const updated = response.data
      setProducts((current) => current.map((product) => product.id === updated.id ? updated : product))
      setEditing(null)
      setDraft(null)
      toast.success('Product updated')
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string | string[] } } })
        .response?.data?.message
      toast.error(Array.isArray(message) ? message.join(', ') : message || 'Could not update product')
    } finally {
      setSaving(false)
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete ${product.name}?`)) return
    try {
      await adminApi.deleteProduct(product.id)
      setProducts((current) => current.filter((item) => item.id !== product.id))
      setStats((current) => current ? { ...current, totalProducts: current.totalProducts - 1 } : current)
      toast.success('Product deleted')
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })
        .response?.data?.message
      toast.error(message || 'Could not delete product')
    }
  }

  async function updateUser(account: AdminUser, data: Partial<Pick<AdminUser, 'role' | 'isActive'>>) {
    try {
      const response = await adminApi.updateUser(account.id, data)
      setUsers((current) => current.map((item) => item.id === account.id ? response.data : item))
      toast.success('User updated')
    } catch {
      toast.error('Could not update user')
    }
  }

  async function deleteUser(account: AdminUser) {
    if (!window.confirm(`Delete ${account.name}'s account? This cannot be undone.`)) return
    try {
      await adminApi.deleteUser(account.id)
      setUsers((current) => current.filter((item) => item.id !== account.id))
      setStats((current) => current ? { ...current, totalUsers: current.totalUsers - 1 } : current)
      toast.success('User deleted')
    } catch {
      toast.error('Could not delete user')
    }
  }

  if (!isAuthenticated || user?.role !== 'admin') return null

  return (
    <div className="min-h-screen bg-sand-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-sm font-semibold text-pistachio-dark">Admin panel</p>
            <h1 className="text-4xl font-bold text-olive">Store dashboard</h1>
          </div>
          <Link to="/products/new" className="btn-primary inline-flex items-center gap-2">
            <Plus size={17} /> Add product
          </Link>
        </div>

        {loading ? (
          <div className="text-olive-muted">Loading dashboard...</div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Products', value: stats?.totalProducts ?? 0, icon: Package },
                { label: 'Users', value: stats?.totalUsers ?? 0, icon: Users },
                { label: 'Orders', value: stats?.totalOrders ?? 0, icon: ShoppingBag },
                { label: 'Revenue', value: `Rs. ${(stats?.totalRevenue ?? 0).toLocaleString('en-NP')}`, icon: BarChart3 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-sand-50 rounded-2xl border border-sand-300 p-5 flex items-center gap-4">
                  <div className="bg-pistachio-pale text-pistachio-dark rounded-xl p-3"><Icon size={20} /></div>
                  <div>
                    <p className="text-sm text-olive-muted">{label}</p>
                    <p className="text-2xl font-bold text-olive">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2 mb-5">
              <button onClick={() => setTab('products')} className={`px-4 py-2 rounded-xl text-sm font-semibold border ${tab === 'products' ? 'bg-pistachio border-pistachio text-olive' : 'border-sand-300 text-olive-muted bg-sand-50'}`}>Products</button>
              <button onClick={() => setTab('users')} className={`px-4 py-2 rounded-xl text-sm font-semibold border ${tab === 'users' ? 'bg-pistachio border-pistachio text-olive' : 'border-sand-300 text-olive-muted bg-sand-50'}`}>Users</button>
            </div>

            {tab === 'products' ? (
              <section className="bg-sand-50 rounded-2xl border border-sand-300 overflow-hidden">
                <div className="px-5 py-4 border-b border-sand-300 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-olive">Products</h2>
                  <span className="text-sm text-olive-muted">{products.length} total</span>
                </div>
                <div className="divide-y divide-sand-300">
                  {products.map((product) => (
                    <div key={product.id} className="px-5 py-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-olive truncate">{product.name}</p>
                        <p className="text-sm text-olive-muted">
                          {product.category} · Rs. {Number(product.price).toLocaleString('en-NP')} · {product.variant?.reduce((sum, variant) => sum + Number(variant.stock || 0), 0) || 0} in stock
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEditor(product)} className="inline-flex items-center gap-1.5 text-olive-muted hover:text-pistachio-dark px-3 py-2 rounded-lg hover:bg-pistachio-pale" aria-label={`Edit ${product.name}`}>
                          <Edit3 size={16} /> Edit
                        </button>
                        <button onClick={() => deleteProduct(product)} className="text-olive-muted hover:text-red-600 p-2" aria-label={`Delete ${product.name}`}>
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <section className="bg-sand-50 rounded-2xl border border-sand-300 overflow-hidden">
                <div className="px-5 py-4 border-b border-sand-300 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                  <h2 className="text-xl font-semibold text-olive">Registered users</h2>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-olive-muted" />
                      <input value={userSearch} onChange={(event) => setUserSearch(event.target.value)} placeholder="Search users" className="input-field !py-2 pl-9 w-48 sm:w-64" />
                    </div>
                    <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as 'all' | 'user' | 'admin')} className="input-field !py-2 w-32">
                      <option value="all">All roles</option>
                      <option value="user">Customer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-olive-muted border-b border-sand-300">
                      <tr><th className="px-5 py-3 font-medium">Name</th><th className="px-5 py-3 font-medium">Email</th><th className="px-5 py-3 font-medium">Role</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Join date</th><th className="px-5 py-3"></th></tr>
                    </thead>
                    <tbody className="divide-y divide-sand-300">
                      {filteredUsers.map((account) => (
                        <tr key={account.id} className="text-olive">
                          <td className="px-5 py-4 font-medium">{account.name}</td>
                          <td className="px-5 py-4 text-olive-muted">{account.email}</td>
                          <td className="px-5 py-4">
                            <select value={account.role} onChange={(event) => updateUser(account, { role: event.target.value as 'user' | 'admin' })} className="border border-sand-300 rounded-lg bg-sand-50 px-2 py-1.5">
                              <option value="user">Customer</option><option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="px-5 py-4">
                            <button onClick={() => updateUser(account, { isActive: !account.isActive })} className={`px-2.5 py-1 rounded-full text-xs font-semibold ${account.isActive ? 'bg-pistachio-pale text-pistachio-dark' : 'bg-red-50 text-red-600'}`}>
                              {account.isActive ? 'Active' : 'Suspended'}
                            </button>
                          </td>
                          <td className="px-5 py-4 text-olive-muted">{new Date(account.createdAt).toLocaleDateString()}</td>
                          <td className="px-5 py-4 text-right"><button onClick={() => deleteUser(account)} className="text-olive-muted hover:text-red-600 p-2" aria-label={`Delete ${account.name}`}><Trash2 size={16} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredUsers.length === 0 && <p className="text-center text-olive-muted py-10">No users found.</p>}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {editing && draft && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-olive/30" onClick={() => setEditing(null)}>
          <aside className="h-full w-full max-w-xl bg-sand-50 border-l border-sand-300 overflow-y-auto p-6" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div><p className="text-xs uppercase tracking-widest text-pistachio-dark">Product editor</p><h2 className="text-3xl text-olive">Edit {editing.name}</h2></div>
              <button onClick={() => setEditing(null)} className="p-2 rounded-lg hover:bg-sand-200"><X size={20} /></button>
            </div>
            <form onSubmit={saveProduct} className="space-y-5">
              <label className="block"><span className="text-sm font-medium text-olive mb-1 block">Title</span><input required className="input-field" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
              <div className="grid sm:grid-cols-2 gap-4">
                <label><span className="text-sm font-medium text-olive mb-1 block">Price (NPR)</span><input required min="0.01" step="0.01" type="number" className="input-field" value={draft.price} onChange={(event) => setDraft({ ...draft, price: Number(event.target.value) })} /></label>
                <label><span className="text-sm font-medium text-olive mb-1 block">Category</span><select className="input-field" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value as Product['category'] })}><option value="electronics">Electronics</option><option value="cloth">Cloth</option><option value="phones">Phones</option><option value="speakers">Speakers</option></select></label>
              </div>
              <label className="block"><span className="text-sm font-medium text-olive mb-1 block">Brand</span><input required className="input-field" value={draft.brand} onChange={(event) => setDraft({ ...draft, brand: event.target.value })} /></label>
              <label className="block"><span className="text-sm font-medium text-olive mb-1 block">Description</span><textarea required rows={4} className="input-field resize-y" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>

              <div>
                <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium text-olive">Variants and stock</span><button type="button" onClick={() => setDraft({ ...draft, variant: [...draft.variant, { color: '', size: '', stock: 0 }] })} className="text-sm text-pistachio-dark font-semibold">+ Add variant</button></div>
                <div className="space-y-2">
                  {draft.variant.map((variant, index) => (
                    <div key={index} className="grid grid-cols-[1fr_1fr_100px_auto] gap-2">
                      <input required className="input-field" placeholder="Color" value={variant.color} onChange={(event) => setDraft({ ...draft, variant: draft.variant.map((item, itemIndex) => itemIndex === index ? { ...item, color: event.target.value } : item) })} />
                      <input className="input-field" placeholder="Size (optional)" value={variant.size} onChange={(event) => setDraft({ ...draft, variant: draft.variant.map((item, itemIndex) => itemIndex === index ? { ...item, size: event.target.value } : item) })} />
                      <input required min="0" type="number" className="input-field" placeholder="Stock" value={variant.stock} onChange={(event) => setDraft({ ...draft, variant: draft.variant.map((item, itemIndex) => itemIndex === index ? { ...item, stock: Number(event.target.value) } : item) })} />
                      <button type="button" disabled={draft.variant.length === 1} onClick={() => setDraft({ ...draft, variant: draft.variant.filter((_, itemIndex) => itemIndex !== index) })} className="p-2 text-olive-muted disabled:opacity-30"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>

              <label className="block"><span className="text-sm font-medium text-olive mb-1 block">Images</span><input type="file" accept="image/*" multiple className="input-field" onChange={(event) => setDraft({ ...draft, images: Array.from(event.target.files || []) })} /><span className="text-xs text-olive-muted mt-1 block">{draft.imageIds.length ? `${draft.imageIds.length} existing image(s); ` : ''}{draft.images.length ? `${draft.images.length} new image(s) selected` : 'Adding images replaces the current set.'}</span></label>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save changes'}</button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </div>
  )
}
