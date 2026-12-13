// Test diagrams for the erDiagram NOT NULL (NN) key checks. Made-up shop schema; no real data.

// Uses the new NN marker alone and combined with PK / FK / UK, with and without comments.
export const withNN = `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    CUSTOMER {
        int id PK
        string email UK, NN
        string display_name NN "shown on invoices"
        string phone
    }
    ORDER {
        int id PK, NN
        int customer_id FK, NN "who placed it"
        date placed_on NN
        string note
    }
    LINE_ITEM {
        int order_id PK, FK, NN
        string sku PK,NN
        int quantity NN
    }`;

// Expected key text per entity, row by row (what the key column shows, as for PK / FK / UK today).
export const expectedKeys = {
  CUSTOMER: [["id", "PK"], ["email", "UK,NN"], ["display_name", "NN"], ["phone", ""]],
  ORDER: [["id", "PK,NN"], ["customer_id", "FK,NN"], ["placed_on", "NN"], ["note", ""]],
  LINE_ITEM: [["order_id", "PK,FK,NN"], ["sku", "PK,NN"], ["quantity", "NN"]],
};
export const expectedComments = { display_name: "shown on invoices", customer_id: "who placed it" };

// Diagrams that stock already renders; the mod must render them byte-identically.
export const unchanged = {
  "keys-and-comments (docs example)": `erDiagram
    CAR ||--o{ NAMED-DRIVER : allows
    CAR {
        string registrationNumber PK
        string make
        string model
        string[] parts
    }
    PERSON ||--o{ NAMED-DRIVER : is
    PERSON {
        string driversLicense PK "The license #"
        string(99) firstName "Only 99 characters are allowed"
        string lastName
        string phone UK
        int age
    }
    NAMED-DRIVER {
        string carRegistrationNumber PK, FK
        string driverLicence PK, FK
    }
    MANUFACTURER only one to zero or more CAR : makes`,
  "all key combinations and spacing": `erDiagram
    ACCOUNT ||--o{ SESSION : opens
    ACCOUNT {
        int account_id PK
        string login UK
        int team_id FK
        int profile_id FK, UK
        int legacy_id PK,UK, FK
        datetime created_at PK , UK "comment after keys"
        string notes "comment only"
        string nn_flag
        string nickname
    }
    SESSION {
        string token PK "opaque"
        int account_id FK
    }`,
  "workaround: NN as a comment": `erDiagram
    INVOICE {
        int id PK "NN"
        string number UK "NN, unique per year"
        decimal total "NN"
    }`,
  "no keys, relationships only": `erDiagram
    WAREHOUSE ||--|{ SHELF : has
    SHELF }o--o{ PRODUCT : stores
    PRODUCT |o--|| SUPPLIER : "comes from"`,
  "attributes without keys, LR": `erDiagram
    direction LR
    BOOK {
        string isbn
        string title
        int pages
    }
    AUTHOR {
        string name
    }
    AUTHOR }|..|{ BOOK : writes`,
};
