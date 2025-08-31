import { IconLogout } from '@tabler/icons-react';
import {
    Skeleton,
    Title,
    Container,
    Text,
    Button,
    Modal,
    TextInput,
    NumberInput,
    FileInput,
    Group,
    Select,
    Stack,
    Paper,
    Badge,
    Grid,
    Loader,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconPlus, IconSearch, IconFilter, IconSparkles } from "@tabler/icons-react";
import { modals } from "@mantine/modals";
import ProductCard from "./ProductCard";
import { useState, useMemo, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { isAdminAuthenticated } from "../../shared/auth";
import GS from '../../assets/image.png';

const fetchProducts = async () => {
    const response = await fetch("https://gs-co-be.onrender.com/api/products");
    if (!response.ok) throw new Error("Failed to fetch products");
    return response.json();
};

const stockOptions = [
    { value: "in-stock", label: "In Stock" },
    { value: "low-stock", label: "Low Stock" },
    { value: "out-of-stock", label: "Out of Stock" },
    { value: "pre-order", label: "Pre-Order" },
    { value: "discontinued", label: "Discontinued" },
];

export default function AdminProducts() {
    const isSuperAdmin = isAdminAuthenticated();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isSuperAdmin) {
            navigate("/");
        }
    }, [isSuperAdmin, navigate]);

    const queryClient = useQueryClient();
    const { data, isLoading, error } = useQuery({
        queryKey: ["products"],
        queryFn: fetchProducts,
    });

    const [opened, { open, close }] = useDisclosure(false);
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [size, setSize] = useState("");
    const [stock, setStock] = useState("");
    const [price, setPrice] = useState<number | undefined>();
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);

    // Logout state
    const [logoutLoading, setLogoutLoading] = useState(false);

    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

    const handleLogout = () => {
        if (logoutLoading) return;

        modals.openConfirmModal({
            title: "Confirm Logout",
            children: "Are you sure you want to logout?",
            labels: { confirm: "Logout", cancel: "Cancel" },
            confirmProps: { color: "red" },
            onConfirm: () => {
                setLogoutLoading(true);
                setTimeout(() => {
                    localStorage.removeItem("adminToken");
                    navigate("/");
                }, 1000); // Simulate short delay for loader
            },
        });
    };

    const handleAddProduct = async () => {
        if (!name || !imageFile) {
            notifications.show({
                title: "Validation Error",
                message: "Product name, price, and image are required fields",
                color: "red",
            });
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", imageFile);
            formData.append("upload_preset", "yatra-traders-preset");

            const cloudinaryRes = await axios.post(
                "https://api.cloudinary.com/v1_1/dwcwe1zxz/image/upload",
                formData
            );

            const imageUrl = cloudinaryRes.data.secure_url;
            const newProduct = { name, category, stock, price, image: imageUrl, size };

            await axios.post("https://gs-co-be.onrender.com/api/addproduct", newProduct);

            notifications.show({
                title: "Product Added",
                message: "New product has been successfully created",
                color: "green",
            });

            setName("");
            setCategory("");
            setStock("");
            setSize("");
            setPrice(undefined);
            setImageFile(null);
            close();
            queryClient.invalidateQueries({ queryKey: ["products"] });
        } catch (error) {
            notifications.show({
                title: "Creation Failed",
                message: "Unable to add product. Please try again.",
                color: "red",
            });
        } finally {
            setLoading(false);
        }
    };

    const uniqueCategories = useMemo((): string[] => {
        if (!data) return [];
        const categorySet = new Set(
            data.map((item: any) => item.category).filter(Boolean)
        );
        const categories = Array.from(categorySet) as string[];
        return ["All Categories", ...categories];
    }, [data]);

    const filteredProducts = useMemo(() => {
        if (!data) return [];
        return data.filter((product: any) => {
            const matchesName = product.name
                .toLowerCase()
                .includes(searchTerm.toLowerCase());
            const matchesCategory = categoryFilter
                ? product.category === categoryFilter
                : true;
            return matchesName && matchesCategory;
        });
    }, [data, searchTerm, categoryFilter]);

    return (
        <Container size="100%" py="xl">
            {/* Header Section */}
            <Paper
                p="xl"
                radius="xl"
                style={{
                    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
                    marginBottom: 32,
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        position: "absolute",
                        top: -50,
                        right: -50,
                        width: 200,
                        height: 200,
                        background:
                            "radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)",
                        borderRadius: "50%",
                    }}
                />

                <Group justify="space-between" align="center">
                    <div>
                        <img src={GS} alt="GSandCO" height={100} style={{ borderRadius: "100%" }} />
                    </div>
                    <div>
                        <Group align="center" gap="sm" mb="xs">
                            <IconSparkles size={32} color="#fbbf24" />
                            <Title
                                order={1}
                                style={{
                                    background:
                                        "linear-gradient(135deg, #ffffff 0%, #e2e8f0 100%)",
                                    backgroundClip: "text",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                    fontSize: "2.5rem",
                                    fontWeight: 800,
                                    letterSpacing: "-0.025em",
                                }}
                            >
                                GS & Co Premium Collection
                            </Title>
                        </Group>
                        <Text size="lg" c="gray.3" fw={500}>
                            Manage your luxury product catalog with precision and style
                        </Text>
                    </div>
                    <Badge
                        size="lg"
                        variant="light"
                        color="blue"
                        style={{
                            background: "rgba(59, 130, 246, 0.1)",
                            color: "#93c5fd",
                            border: "1px solid rgba(59, 130, 246, 0.2)",
                        }}
                    >
                        {data?.length || 0} Products
                    </Badge>
                </Group>
                   <div style={{display:"flex", justifyContent:"end"}}>
                        {logoutLoading ? (
                            <Loader size="sm" color="white" />
                        ) : (
                            <IconLogout
                                style={{ color: "white", cursor: "pointer", display:"flex"}}
                                onClick={handleLogout}
                            />
                        )}
                    </div>
            </Paper>

            {/* Controls Section */}
            <Paper
                p="lg"
                radius="lg"
                mb="xl"
                style={{
                    background: "linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)",
                    border: "1px solid #e2e8f0",
                }}
            >
                <Grid gutter="md" align="end">
                    <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                        <Button
                            leftSection={<IconPlus size={18} />}
                            onClick={open}
                            size="md"
                            style={{
                                background:
                                    "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
                                fontWeight: 600,
                                width: "100%",
                            }}
                        >
                            Add New Product
                        </Button>
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                        <TextInput
                            placeholder="Search products..."
                            leftSection={<IconSearch size={18} />}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.currentTarget.value)}
                            styles={{
                                input: {
                                    borderColor: "#d1d5db",
                                    "&:focus": { borderColor: "#3b82f6" },
                                },
                            }}
                        />
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, sm: 12, md: 5 }}>
                        <Select
                            placeholder="Filter by category"
                            leftSection={<IconFilter size={18} />}
                            data={uniqueCategories}
                            value={categoryFilter || "All Categories"}
                            onChange={(value) =>
                                setCategoryFilter(value === "All Categories" ? null : value)
                            }
                            styles={{
                                input: {
                                    borderColor: "#d1d5db",
                                    "&:focus": { borderColor: "#3b82f6" },
                                },
                            }}
                        />
                    </Grid.Col>
                </Grid>
            </Paper>

            {/* Add Product Modal */}
            <Modal
                opened={opened}
                onClose={close}
                title={
                    <Text fw={700} size="lg" style={{ color: "#1e293b" }}>
                        Add New Product
                    </Text>
                }
                centered
                size="md"
                radius="lg"
                styles={{
                    content: {
                        background: "linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)",
                    },
                    header: {
                        borderBottom: "1px solid #e2e8f0",
                        paddingBottom: 16,
                    },
                }}
            >
                <Stack gap="md">
                    <TextInput
                        label="Product Name"
                        placeholder="Enter product name"
                        value={name}
                        onChange={(e) => setName(e.currentTarget.value)}
                        required
                        styles={{
                            label: { fontWeight: 600, color: "#374151" },
                            input: {
                                borderColor: "#d1d5db",
                                "&:focus": { borderColor: "#3b82f6" },
                            },
                        }}
                    />

                    <TextInput
                        label="Category"
                        placeholder="Enter category"
                        value={category}
                        onChange={(e) => setCategory(e.currentTarget.value)}
                        styles={{
                            label: { fontWeight: 600, color: "#374151" },
                            input: {
                                borderColor: "#d1d5db",
                                "&:focus": { borderColor: "#3b82f6" },
                            },
                        }}
                    />

                       <TextInput
                        label="Size"
                        placeholder="Enter Size"
                        value={size}
                        onChange={(e) => setSize(e.currentTarget.value)}
                        styles={{
                            label: { fontWeight: 600, color: "#374151" },
                            input: {
                                borderColor: "#d1d5db",
                                "&:focus": { borderColor: "#3b82f6" },
                            },
                        }}
                    />

                    <Select
                        label="Stock Status"
                        placeholder="Select stock status"
                        data={stockOptions}
                        value={stock}
                        onChange={(value) => setStock(value || "")}
                        styles={{
                            label: { fontWeight: 600, color: "#374151" },
                            input: {
                                borderColor: "#d1d5db",
                                "&:focus": { borderColor: "#3b82f6" },
                            },
                        }}
                    />

                    <NumberInput
                        label="Price (₹)"
                        placeholder="Enter price"
                        value={price}
                        onChange={(value) =>
                            typeof value === "number" ? setPrice(value) : setPrice(undefined)
                        }
                        min={0}
                        styles={{
                            label: { fontWeight: 600, color: "#374151" },
                            input: {
                                borderColor: "#d1d5db",
                                "&:focus": { borderColor: "#3b82f6" },
                            },
                        }}
                    />

                    <FileInput
                        label="Product Image"
                        accept="image/*"
                        value={imageFile}
                        onChange={setImageFile}
                        placeholder="Upload product image"
                        required
                        styles={{
                            label: { fontWeight: 600, color: "#374151" },
                            input: {
                                borderColor: "#d1d5db",
                                "&:focus": { borderColor: "#3b82f6" },
                            },
                        }}
                    />

                    <Group justify="flex-end" mt="md">
                        <Button variant="subtle" color="gray" onClick={close}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleAddProduct}
                            loading={loading}
                            style={{
                                background:
                                    "linear-gradient(135deg, #059669 0%, #047857 100%)",
                                fontWeight: 600,
                            }}
                        >
                            Create Product
                        </Button>
                    </Group>
                </Stack>
            </Modal>

            {/* Products Grid */}
            {isLoading ? (
                <Grid gutter="xl">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Grid.Col key={i} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
                            <Skeleton height={400} radius="xl" />
                        </Grid.Col>
                    ))}
                </Grid>
            ) : error ? (
                <Paper p="xl" radius="lg" style={{ textAlign: "center" }}>
                    <Text c="red" size="lg" fw={600}>
                        Failed to load products
                    </Text>
                    <Text c="dimmed" mt="xs">
                        Please check your connection and try again
                    </Text>
                </Paper>
            ) : filteredProducts.length === 0 ? (
                <Paper p="xl" radius="lg" style={{ textAlign: "center" }}>
                    <Text size="lg" fw={600} c="dimmed">
                        No products found
                    </Text>
                    <Text c="dimmed" mt="xs">
                        Try adjusting your search or filter criteria
                    </Text>
                </Paper>
            ) : (
                <Grid gutter="xl">
                    {filteredProducts.map((product: any) => (
                        <Grid.Col key={product._id} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
                            <ProductCard product={product} />
                        </Grid.Col>
                    ))}
                </Grid>
            )}
        </Container>
    );
}
