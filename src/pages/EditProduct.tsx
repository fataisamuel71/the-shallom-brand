import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

function EditProduct() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("");
  const [price, setPrice] = useState("");
  const [formerPrice, setFormerPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [currentImage, setCurrentImage] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [message, setMessage] = useState("");
  const [checkingAccess, setCheckingAccess] = useState(true);

  useEffect(() => {
    const checkAdminAccess = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/admin/login");
        return;
      }

      const { data: admin, error } = await supabase
        .from("admin_users")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error || !admin) {
        await supabase.auth.signOut();
        navigate("/admin/login");
        return;
      }

      setCheckingAccess(false);
    };

    checkAdminAccess();
  }, [navigate]);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", Number(id))
        .maybeSingle();

      if (error || !data) {
        setMessage("Product not found.");
        setLoadingProduct(false);
        return;
      }

      setName(data.name);
      setCategory(data.category);
      setDescription(data.description);
      setColor(data.color ?? "");
      setPrice(String(data.price));
      setFormerPrice(
  data.former_price === null || data.former_price === undefined
    ? ""
    : String(data.former_price)
);
      setStockQuantity(String(data.stock_quantity));
      setCurrentImage(data.image_url ?? "");
      setIsFeatured(data.is_featured ?? false);

      setLoadingProduct(false);
    };

    fetchProduct();
  }, [id]);

  if (checkingAccess || loadingProduct) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F0FA]">
        <p className="text-lg font-semibold text-[#571C7A]">
          Loading product...
        </p>
      </div>
    );
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must not exceed 5MB.");
      return;
    }

    setImage(file);
    setMessage("");
    if (
  formerPrice.trim() !== "" &&
  Number(formerPrice) <= Number(price)
) {
  setMessage("Former price must be greater than the selling price.");
  setLoading(false);
  return;
}
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  setLoading(true);
  setMessage("");

  let uploadedFilePath = "";

  try {
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("Please log in again.");
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !admin) {
      throw new Error("You are not authorized to edit products.");
    }

    let imageUrl = currentImage;

    // Upload a new photograph only if one was selected.
    if (image) {
      uploadedFilePath = `${user.id}/${Date.now()}-${image.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(uploadedFilePath, image);

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(uploadedFilePath);

      imageUrl = publicUrlData.publicUrl;
    }

if (isFeatured) {
  const { error: featureError } = await supabase
    .from("products")
    .update({ is_featured: false })
    .eq("category", category)
    .eq("is_featured", true)
    .neq("id", Number(id));

  if (featureError) {
    throw featureError;
  }
}

    const { error: updateError } = await supabase
      .from("products")
      .update({
        name,
        category,
        description,
        color,
        price: Number(price),
        former_price: formerPrice.trim() === "" ? null : Number(formerPrice),
        stock_quantity: Number(stockQuantity),
        image_url: imageUrl,
        is_featured: isFeatured
      })
      .eq("id", Number(id));

    if (updateError) {
      throw updateError;
    }

    setCurrentImage(imageUrl);
    setImage(null);
    setMessage("Product updated successfully!");

    const imageInput = document.getElementById(
      "product-image"
    ) as HTMLInputElement;

    if (imageInput) imageInput.value = "";

  } catch (error) {
    // Remove a newly uploaded image if the product update fails.
    if (uploadedFilePath) {
      await supabase.storage
        .from("product-images")
        .remove([uploadedFilePath]);
    }

    setMessage(
      error instanceof Error
        ? error.message
        : "Something went wrong. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-[#F5F0FA] px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-md">

        <button
          type="button"
          onClick={() => navigate("/admin/products")}
          className="mb-6 font-medium text-[#8B5BA5] hover:text-[#571C7A]"
        >
          ← Back to Products
        </button>

        <h1 className="text-3xl font-bold text-[#571C7A]">
          Edit Product
        </h1>

        <p className="mb-8 mt-2 text-gray-500">
          Update the details of this product.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Product Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8B5BA5]"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Product Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8B5BA5]"
            >
              <option value="">Select a category</option>
              <option value="Bedsheets">Bedsheets</option>
              <option value="Duvets">Duvets</option>
              <option value="Throw Pillows">Throw Pillows</option>
              <option value="Curtains">Curtains</option>
              <option value="Window Blinds">Window Blinds</option>
              <option value="Pillows">Pillows</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Product Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={5}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8B5BA5]"
            />
          </div>

          <div>
  <label className="mb-2 block font-medium text-gray-700">
    Product Color
  </label>

  <input
    type="text"
    value={color}
    onChange={(e) => setColor(e.target.value)}
    placeholder="Enter product color (e.g., White, Purple, Blue)"
    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8B5BA5]"
  />
</div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Selling Price (₦)
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8B5BA5]"
            />
          </div>

          <div>
  <label className="mb-2 block font-medium text-gray-700">
    Former Price (₦) - Optional
  </label>

  <input
    type="number"
    min="0"
    step="0.01"
    value={formerPrice}
    onChange={(e) => setFormerPrice(e.target.value)}
    placeholder="Enter former price"
    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8B5BA5]"
  />
</div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Stock Quantity
            </label>

            <input
              type="number"
              min="0"
              step="1"
              value={stockQuantity}
              onChange={(e) => setStockQuantity(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8B5BA5]"
            />
          </div>

<div className="rounded-lg border border-purple-200 bg-purple-50 p-5">
  <label className="flex cursor-pointer items-center gap-3">
    <input
      type="checkbox"
      checked={isFeatured}
      onChange={(e) => setIsFeatured(e.target.checked)}
      className="h-5 w-5 accent-[#571C7A]"
    />

    <span className="font-semibold text-[#571C7A]">
      Feature this product on homepage
    </span>
  </label>

  <p className="mt-2 text-sm text-gray-500">
    Select this option to display this product in its category's featured section.
  </p>
</div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Current Product Photograph
            </label>

            {currentImage && (
              <img
                src={currentImage}
                alt={name}
                className="mb-4 h-48 w-full rounded-lg object-cover"
              />
            )}

            <input
              id="product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="w-full rounded-lg border border-gray-300 p-3"
            />

            <p className="mt-2 text-xs text-gray-400">
              Select a new image only if you want to replace the current one.
              JPG, PNG or WEBP. Maximum size: 5MB.
            </p>

            {image && (
              <p className="mt-2 text-sm text-green-600">
                Selected: {image.name}
              </p>
            )}
          </div>

          {message && (
            <p className="rounded-lg bg-purple-50 p-4 text-sm text-[#571C7A]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#571C7A] py-4 font-semibold text-white transition hover:bg-[#713A91] disabled:opacity-60"
          >
            {loading ? "Updating Product..." : "Update Product"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default EditProduct;