// API
const API_URL = "https://dummyjson.com/products";

// Global Variables
let products = [];
let editingProductId = null;

// Get Products
async function getProducts() {
    try {
        showLoading(true);
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error("failed to fetch Product");
        }
        const data = await response.json();
        products = data.products;
        displayProducts(products);
    } catch (error) {
        console.log(error);
        showError("Failed to Load Products");
    } finally {
        showLoading(false);
    }
}

// Display Products
function displayProducts(productsArray) {
    const container = document.querySelector("#productsContainer");
    container.innerHTML = "";

    // No Products
    if (productsArray.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="alert theme-warning text-center">No Products Found</div>
            </div>`;
        return;
    }

    productsArray.forEach(product => {
        container.innerHTML += `
            <div class="col-12 md:col-6 lg:col-4 xl:col-3">
                <div class="card product-card shadow-sm">
                    <img src="${product.thumbnail}" class="card-img-top product-image">
                    <div class="card-body d-flex flex-column">
                        <span class="badge mb-2">${product.category}</span>
                        <h5 class="card-title product-title">${product.title}</h5>
                        <p class="text-muted product-description">${product.description}</p>
                        <p class="product-price">$${product.price}</p>
                        <div class="card-buttons mt-auto d-flex gap-2">
                            <button class="btn-solid theme-accent w-100" onclick="editProduct(${product.id})">Edit</button>
                            <button class="btn-solid theme-danger w-100" onclick="deleteProduct(${product.id})">Delete</button>
                        </div>
                    </div>
                </div>
            </div>`;
    });
}

// Open Add Modal
function openAddModal() {
    editingProductId = null;
    document.querySelector("#productTitle").textContent = "Add Product";
    document.querySelector("#productForm").reset();
    document.querySelector("#productId").value = "";
}

// Save Product
async function saveProduct() {
    const form = document.querySelector("#productForm");
    if (!form.reportValidity()) return;

    const title = document.querySelector("#title").value.trim();
    const price = Number(document.querySelector("#price").value);
    const category = document.querySelector("#category").value.trim();
    const image = document.querySelector("#image").value.trim();
    const description = document.querySelector("#description").value.trim();

    const productData = {
        title: title,
        price: price,
        category: category,
        thumbnail: image,
        description: description
    };

    try {
        if (editingProductId) {
            await updateProduct(editingProductId, productData);
        } else {
            await createProduct(productData);
        }
    } catch (error) {
        console.log(error);
        showError("Something Went Wrong");
    }
}

// createProduct
async function createProduct(productData) {
    const response = await fetch(`${API_URL}/add`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(productData)
    });

    if (!response.ok) {
        throw new Error("failed to create product");
    }

    const newProduct = await response.json();
    newProduct.id = Date.now();
    products.unshift(newProduct);
    displayProducts(products);
    closeModal();
    alert("Product added successfully");
}

// Edit Product
function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    editingProductId = id;

    document.querySelector("#productTitle").textContent = "Edit Product";
    document.querySelector("#productId").value = product.id;
    document.querySelector("#title").value = product.title;
    document.querySelector("#price").value = product.price;
    document.querySelector("#category").value = product.category;
    document.querySelector("#image").value = product.thumbnail;
    document.querySelector("#description").value = product.description;

    const dialog = document.querySelector("#productModal");
    if (!dialog.open) {
        dialog.showModal();
    }
}

// Update Product
async function updateProduct(id, productData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(productData)
    });

    if (!response.ok && response.status !== 404) {
        throw new Error("failed to update product");
    }

    products = products.map(p =>
        p.id === id ? { ...p, ...productData } : p
    );

    displayProducts(products);
    closeModal();
    editingProductId = null;
    alert("Product updated successfully");
}

// Delete Product
async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok && response.status !== 404) {
            throw new Error("failed to delete product");
        }

        products = products.filter(p => p.id !== id);
        displayProducts(products);
        alert("Product deleted successfully");
    } catch (error) {
        console.log(error);
        showError("Failed to delete product");
    }
}

// Search Products
function searchProducts() {
    const text = document.querySelector("#searchInput").value.toLowerCase().trim();

    const filtered = products.filter(p =>
        p.title.toLowerCase().includes(text) ||
        p.category.toLowerCase().includes(text)
    );

    displayProducts(filtered);
}

// Loading
function showLoading(show) {
    const loading = document.querySelector("#loading");
    if (show) {
        loading.classList.remove("d-none");
    } else {
        loading.classList.add("d-none");
    }
}

// showError
function showError(message) {
    const error = document.querySelector("#errorMessage");
    error.innerText = message;
    error.classList.remove("d-none");
    setTimeout(() => {
        error.classList.add("d-none");
    }, 4000);
}

// closeModal
function closeModal() {
    document.querySelector("#productModal").close();
}

getProducts();