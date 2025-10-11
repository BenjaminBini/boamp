# ODSQL Query Guide for BOAMP API

## Overview

ODSQL (Opendatasoft Query Language) is used to filter and query the BOAMP API. This guide shows how to construct queries for the BOAMP dataset.

## Current Implementation

### Active Filters

```typescript
// Descriptor code filter (array field)
descripteur_code in ("163", "186", "183")

// Date filter (future deadlines only)
datelimitereponse >= "2024-01-01"

// Combined with AND
descripteur_code in ("163", "186", "183") AND datelimitereponse >= "2024-01-01"
```

## ODSQL Syntax Reference

### Array Fields

For fields that contain arrays (like `descripteur_code`):

```sql
-- Check if array contains one or more values
descripteur_code in ("163", "186", "183")

-- Check if array contains specific value
descripteur_code = "163"

-- Negation
NOT descripteur_code in ("163", "186")
```

### Date Comparisons

For date/datetime fields:

```sql
-- Greater than or equal
datelimitereponse >= "2025-10-06"

-- Less than
dateparution < "2025-12-31"

-- Between dates
dateparution >= "2025-01-01" AND dateparution <= "2025-12-31"

-- Relative dates (if supported)
datelimitereponse >= date'now'
```

### String Fields

For text fields:

```sql
-- Exact match
nomacheteur = "Ville de Paris"

-- Contains (case insensitive)
objet LIKE "travaux"

-- Starts with
nomacheteur LIKE "Ville%"

-- Multiple conditions
nomacheteur LIKE "Paris" OR nomacheteur LIKE "Lyon"
```

### Numeric Fields

For numeric fields:

```sql
-- Equality
code_departement = "75"

-- Range
montant >= 10000 AND montant <= 50000
```

### Logical Operators

```sql
-- AND
condition1 AND condition2

-- OR
condition1 OR condition2

-- NOT
NOT condition

-- Grouping with parentheses
(condition1 OR condition2) AND condition3
```

## Common Use Cases

### Filter by Department

```sql
code_departement = "75"  -- Paris only
code_departement in ("75", "92", "93", "94")  -- Île-de-France
```

### Filter by Status

```sql
etat = "publie"  -- Published announcements only
etat in ("publie", "archive")  -- Published or archived
```

### Filter by Procedure Type

```sql
procedure_libelle = "Appel d'offres ouvert"
procedure_libelle LIKE "Appel%"
```

### Filter by Date Range

```sql
-- Last 30 days
dateparution >= "2025-09-06" AND dateparution <= "2025-10-06"

-- Future deadlines
datelimitereponse >= "2025-10-06"

-- Specific year
dateparution >= "2025-01-01" AND dateparution < "2026-01-01"
```

### Complex Filters

```sql
-- Specific descriptors AND department AND future deadline
descripteur_code in ("163", "186", "183")
AND code_departement = "75"
AND datelimitereponse >= "2025-10-06"

-- Multiple descriptors OR specific organization
descripteur_code in ("163") OR nomacheteur LIKE "Ministère"
```

## Field Reference

### Key Filterable Fields

| Field               | Type     | Description       | Example             |
| ------------------- | -------- | ----------------- | ------------------- |
| `descripteur_code`  | Array    | Category codes    | `in ("163", "186")` |
| `datelimitereponse` | DateTime | Response deadline | `>= "2025-10-06"`   |
| `dateparution`      | Date     | Publication date  | `= "2025-10-06"`    |
| `code_departement`  | Array    | Department codes  | `in ("75", "92")`   |
| `nomacheteur`       | String   | Buyer name        | `LIKE "Paris"`      |
| `etat`              | String   | Status            | `= "publie"`        |
| `famille`           | String   | Family code       | `= "01"`            |
| `nature`            | String   | Nature code       | `= "M"`             |
| `perimetre`         | String   | Scope             | `= "L"`             |

## API Query Parameters

### Complete Example

```javascript
const params = new URLSearchParams({
  where: 'descripteur_code in ("163") AND datelimitereponse >= "2025-10-06"',
  limit: "20",
  offset: "0",
  order_by: "datelimitereponse DESC",
});

const url = `https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records?${params}`;
```

### Order By Options

```sql
-- Descending (newest first)
order_by: 'datelimitereponse DESC'

-- Ascending (oldest first)
order_by: 'datelimitereponse ASC'

-- Multiple fields
order_by: 'dateparution DESC, datelimitereponse ASC'
```

## Modifying the Application Filters

### To Change Descriptor Codes

Edit `/src/services/boampApi.ts`:

```typescript
export const buildDescripteurFilter = (): string => {
  // Change these values to filter different categories
  return 'descripteur_code in ("163", "186", "183")';
};
```

### To Change Date Filter

```typescript
export const buildDateFilter = (): string => {
  // Option 1: Future deadlines only (current)
  const today = new Date().toISOString().split("T")[0];
  return `datelimitereponse >= "${today}"`;

  // Option 2: Last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  return `dateparution >= "${thirtyDaysAgo.toISOString().split("T")[0]}"`;

  // Option 3: No date filter
  return "";
};
```

### To Add Department Filter

```typescript
export const buildDepartmentFilter = (departments: string[]): string => {
  const deptList = departments.map((d) => `"${d}"`).join(", ");
  return `code_departement in (${deptList})`;
};

// In buildWhereClause
filters.push(buildDepartmentFilter(["75", "92", "93", "94"]));
```

## Testing Queries

You can test queries directly in the browser:

```
https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records?where=descripteur_code%20in%20(%22163%22)&limit=5
```

Or use the Opendatasoft explore interface:

```
https://boamp-datadila.opendatasoft.com/explore/dataset/boamp/
```

## References

- [Opendatasoft Query Language Documentation](https://help.opendatasoft.com/apis/ods-search-v2/#query-language)
- [BOAMP Dataset Explorer](https://boamp-datadila.opendatasoft.com/explore/dataset/boamp/)
- [ODSQL Operators Reference](https://help.opendatasoft.com/apis/ods-search-v2/#operators)
