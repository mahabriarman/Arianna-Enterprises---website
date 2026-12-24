# Common UI Components

Reusable UI components for the Arianna Enterprises frontend.

These components are designed to provide consistent styling and behavior
across customer, retail, wholesale, customization, and admin modules.

## Components

| Component          | Purpose                                           |
| ------------------ | ------------------------------------------------- |
| Button             | Reusable buttons with variants and loading states |
| Input              | Form input with labels and validation             |
| Select             | Reusable dropdown field                           |
| Textarea           | Multiline form input                              |
| Card               | Content container                                 |
| Modal              | Reusable popup dialog                             |
| ConfirmationDialog | Confirmation before important actions             |
| LoadingSpinner     | Loading indicator                                 |
| EmptyState         | Display when no data is available                 |
| StatusBadge        | Display record or order status                    |
| Alert              | Success, danger, warning, and info messages       |
| FormError          | Display form validation errors                    |
| PageHeader         | Consistent page heading and actions               |
| SearchInput        | Reusable search field                             |
| Table              | Display structured tabular data                   |

## Usage Examples

### Button

```jsx
import Button from './Button.jsx'

;<Button variant="primary" onClick={handleClick}>
  Save
</Button>
```

Supported variants: `primary`, `secondary`, `outline`, `danger`.

Props: `children`, `variant`, `type`, `loading`, `disabled`, `className`.

### Input

```jsx
import Input from './Input.jsx'

;<Input
  label="Email"
  name="email"
  type="email"
  value={email}
  onChange={handleChange}
  required
  error={emailError}
/>
```

Props: `id`, `label`, `type`, `name`, `value`, `onChange`,
`placeholder`, `error`, `helperText`, `required`, `disabled`.

### Select

```jsx
import Select from './Select.jsx'

;<Select
  label="Category"
  name="category"
  value={category}
  onChange={handleChange}
  options={[
    { value: 'shirts', label: 'Shirts' },
    { value: 'pants', label: 'Pants' },
  ]}
/>
```

Props: `id`, `label`, `name`, `value`, `onChange`, `options`,
`placeholder`, `error`, `helperText`, `required`, `disabled`.

### Textarea

```jsx
import Textarea from './Textarea.jsx'

;<Textarea
  label="Description"
  name="description"
  value={description}
  onChange={handleChange}
  rows={4}
/>
```

Props: `id`, `label`, `name`, `value`, `onChange`, `placeholder`,
`rows`, `error`, `helperText`, `required`, `disabled`.

### Card

```jsx
import Card from './Card.jsx'

;<Card title="Product Details" description="Product information">
  <p>Product content goes here.</p>
</Card>
```

Props: `children`, `title`, `description`, `variant`, `className`.

### Modal

```jsx
import Modal from './Modal.jsx'

;<Modal open={isOpen} onClose={handleClose} title="Details">
  <p>Modal content goes here.</p>
</Modal>
```

Props: `open`, `onClose`, `title`, `children`, `className`.

### ConfirmationDialog

```jsx
import ConfirmationDialog from './ConfirmationDialog.jsx'

;<ConfirmationDialog
  open={isOpen}
  onClose={handleClose}
  onConfirm={handleConfirm}
  title="Delete item?"
  message="Are you sure you want to delete this item?"
/>
```

Props: `open`, `onClose`, `onConfirm`, `title`, `message`,
`confirmText`, `cancelText`, `variant`, `loading`.

### LoadingSpinner

```jsx
import LoadingSpinner from './LoadingSpinner.jsx'

;<LoadingSpinner size="medium" label="Loading products..." />
```

Props: `size`, `label`, `className`.

Supported sizes: `small`, `medium`, `large`.

### EmptyState

```jsx
import EmptyState from './EmptyState.jsx'

;<EmptyState title="No products found" description="Try another search." />
```

Props: `title`, `description`, `action`, `className`.

### StatusBadge

```jsx
import StatusBadge from './StatusBadge.jsx'

;<StatusBadge status="Delivered" variant="success" />
```

Props: `status`, `variant`, `className`.

Supported variants: `success`, `warning`, `danger`, `default`.

### Alert

```jsx
import Alert from './Alert.jsx'

;<Alert variant="success" title="Success">
  Product saved successfully.
</Alert>
```

Props: `variant`, `title`, `children`, `dismissible`, `onClose`,
`className`.

Supported variants: `success`, `danger`, `warning`, `info`.

### FormError

```jsx
import FormError from './FormError.jsx'

;<FormError message="Email is required." />
```

Props: `message`, `className`.

### PageHeader

```jsx
import PageHeader from './PageHeader.jsx'
import Button from './Button.jsx'

;<PageHeader
  title="Products"
  description="Manage your products."
  actions={<Button>Add Product</Button>}
/>
```

Props: `title`, `description`, `actions`, `className`.

### SearchInput

```jsx
import SearchInput from './SearchInput.jsx'

;<SearchInput
  value={search}
  onChange={handleSearch}
  placeholder="Search products..."
/>
```

Props: `value`, `onChange`, `placeholder`, `label`, `name`,
`disabled`, `className`.

### Table

```jsx
import Table from './Table.jsx'

const columns = [
  { key: 'name', header: 'Name' },
  { key: 'email', header: 'Email' },
]

const data = [
  { id: 1, name: 'Rahul', email: 'rahul@example.com' },
]

<Table columns={columns} data={data} />
```

Props: `columns`, `data`, `rowKey`, `emptyMessage`, `className`.

Column properties:

- `key`: Data property to display.
- `header`: Column heading.
- `render`: Optional custom cell rendering function.

## Styling

Component styles are maintained in:

`client/src/styles/components.css`

Design tokens are maintained in:

`client/src/styles/variables.css`

Global styles are maintained in:

`client/src/styles/global.css`

Responsive styles are maintained in:

`client/src/styles/responsive.css`

All styles are imported through:

`client/src/index.css`

## Accessibility

- Form labels are connected to their inputs.
- Validation errors use accessible descriptions.
- Buttons support disabled and loading states.
- Modal supports Escape-key closing and dialog attributes.
- Tables use semantic table markup.
- Loading and error messages provide accessibility roles.

## Guidelines

- Keep common components reusable.
- Avoid business-specific logic in common components.
- Use feature-specific components for product or business logic.
- Reuse these components across application modules.
