import Button from '../../../components/common/Button.jsx'
import Input from '../../../components/common/Input.jsx'
import SearchInput from '../../../components/common/SearchInput.jsx'
import Select from '../../../components/common/Select.jsx'

const facets = [
  ['category', 'Category', 'All categories'],
  ['size', 'Size', 'All sizes'],
  ['colour', 'Colour', 'All colours'],
]

export default function CatalogueFilters({
  filters,
  options,
  priceError,
  onChange,
  onClear,
}) {
  function handleChange(event) {
    const { name, value } = event.target
    onChange(name, value)
  }

  return (
    <section
      className="catalogue-filters"
      aria-label="Product search and filters"
    >
      <SearchInput
        name="search"
        label="Search by product name"
        value={filters.search}
        onChange={handleChange}
      />
      {facets.map(([name, label, placeholder]) => {
        const values = options[name]
        const selected = filters[name]
        const choices =
          selected && !values.includes(selected)
            ? [selected, ...values]
            : values
        return (
          <Select
            key={name}
            name={name}
            label={label}
            placeholder={placeholder}
            value={selected}
            options={choices.map((value) => ({ value, label: value }))}
            onChange={handleChange}
          />
        )
      })}
      {[
        ['minPrice', 'Minimum price (₹)'],
        ['maxPrice', 'Maximum price (₹)'],
      ].map(([name, label]) => (
        <Input
          key={name}
          name={name}
          label={label}
          inputMode="decimal"
          value={filters[name]}
          onChange={handleChange}
          aria-invalid={Boolean(priceError)}
          aria-describedby={priceError ? 'catalogue-price-error' : undefined}
        />
      ))}
      {priceError && (
        <p
          id="catalogue-price-error"
          className="catalogue-price-error"
          role="status"
        >
          {priceError}
        </p>
      )}
      <Button
        variant="secondary"
        disabled={!Object.values(filters).some(Boolean)}
        onClick={onClear}
      >
        Clear Filters
      </Button>
    </section>
  )
}
