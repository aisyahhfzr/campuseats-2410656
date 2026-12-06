import { Link, useParams, useSearchParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

const DIETARY_TAGS = [
  'Vegetarian',
  'Vegan',
  'Dairy-Free',
  'Gluten-Free',
  'Nut-Free',
]

function VendorPage() {
  const { id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { vendor, menu, loading, error } = useVendor(id)

  // Read dietary tags from URL search params (e.g., ?tags=Vegetarian,Vegan)
  const tagsParam = searchParams.get('tags')
  const selectedDietaryTags = tagsParam ? tagsParam.split(',').filter(Boolean) : []

  // Toggle tag and update URL search params
  function handleToggleDietaryTag(tag) {
    const updatedTags = selectedDietaryTags.includes(tag)
      ? selectedDietaryTags.filter((t) => t !== tag)
      : [...selectedDietaryTags, tag]

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (updatedTags.length > 0) {
        next.set('tags', updatedTags.join(','))
      } else {
        next.delete('tags')
      }
      return next
    })
  }

  if (loading) return <Loading />
  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    )
  }
  if (!vendor) {
    return (
      <p>
        Vendor not found. <Link to="/">Back to vendors</Link>
      </p>
    )
  }

  // Each cart line must know its vendor, so orders can be split per vendor.
  const items = menu.map((item) => ({
    ...item,
    vendorId: id,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
}))

  // Match items that include every selected dietary tag (or change .every to .some for "any")
  const filteredItems =
    selectedDietaryTags.length > 0
      ? items.filter(
          (item) =>
            Array.isArray(item.tags) &&
            selectedDietaryTags.every((tag) => item.tags.includes(tag)),
        )
      : items

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>

      {/* Dietary Tag Checkboxes */}
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          margin: '1rem 0',
          flexWrap: 'wrap',
          alignItems: 'center',
          background: '#fff',
          padding: '0.5rem 0.75rem',
          borderRadius: '8px',
          border: '1px solid #c5cbd3',
        }}
      >
        <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>Dietary tags:</span>
        {DIETARY_TAGS.map((tag) => (
          <label
            key={tag}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: 400,
            }}
          >
            <input
              type="checkbox"
              checked={selectedDietaryTags.includes(tag)}
              onChange={() => handleToggleDietaryTag(tag)}
            />
            {tag}
          </label>
        ))}
      </div>

      <MenuList items={filteredItems} />
    </section>
  )
}

export default VendorPage