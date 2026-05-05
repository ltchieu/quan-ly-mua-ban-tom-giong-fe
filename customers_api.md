# Customer API Documentation

Base URL: `/customers`

This document describes the endpoints available for managing customers. All successful responses are wrapped in an `ApiResponse` object.

---

## 1. Get All Customers (Paginated)
- **Endpoint**: `GET /customers`
- **Description**: Retrieves a paginated list of customers, optionally filtered by name.
- **Request Parameters**: 
  - `page` (Integer, Optional): The page number to retrieve, starting from 0 (default: 0).
  - `size` (Integer, Optional): The number of records per page (default: 15).
  - `name` (String, Optional): Search term to filter customers by name.
- **Request Body**: None
- **Response Format**: `ApiResponse<CustomerPageResponse>`

### Example Response
```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "customers": [
      {
        "id": 1,
        "address": "123 Main St",
        "customerName": "Nguyen Van A",
        "phone": "0123456789"
      }
    ],
    "totalPages": 5,
    "totalElements": 65
  }
}
```

---

## 2. Get All Customers For Dropdown (Without Pagination)
- **Endpoint**: `GET /customers/customer-name`
- **Description**: Retrieves a list of all customers. Useful for populating dropdowns where all options are needed without pagination.
- **Request Parameters**: None
- **Request Body**: None
- **Response Format**: `ApiResponse<List<CustomerResponse>>`

### Example Response
```json
{
  "code": 200,
  "message": "Success",
  "data": [
    {
      "id": 1,
      "address": "123 Main St",
      "customerName": "Nguyen Van A",
      "phone": "0123456789"
    }
  ]
}
```

---

## 3. Get Customer Detail
- **Endpoint**: `GET /customers/{id}`
- **Description**: Retrieves detailed information for a specific customer.
- **Path Variable**:
  - `id` (Integer): The ID of the customer.
- **Request Body**: None
- **Response Format**: `ApiResponse<CustomerDetailResponse>`

### Example Response
```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "id": 1,
    "address": "123 Main St",
    "customerName": "Nguyen Van A",
    "phone": "0123456789",
    "exports": []
  }
}
```

---

## 4. Create New Customer
- **Endpoint**: `POST /customers`
- **Description**: Creates a new customer record.
- **Request Body**: `CustomerCreationRequest`

### Example Request
```json
{
  "address": "123 Main St",
  "customerName": "Nguyen Van A",
  "phone": "0123456789"
}
```

- **Response Format**: `ApiResponse<CustomerResponse>`
- **Example Response**: Returns the created customer details.

---

## 5. Update Customer
- **Endpoint**: `PUT /customers/{id}`
- **Description**: Updates an existing customer's information. Only changed fields will be updated.
- **Path Variable**:
  - `id` (Integer): The ID of the customer to update.
- **Request Body**: `CustomerCreationRequest` (or specific update fields depending on the DTO)

### Example Request
```json
{
  "address": "456 New St",
  "customerName": "Nguyen Van B",
  "phone": "0987654321"
}
```

- **Response Format**: `ApiResponse<CustomerResponse>`
- **Example Response**: Returns the updated customer details.

