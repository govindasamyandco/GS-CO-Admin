"use client"

import {
    Card,
    Text,
    Button,
    Group,
    Image,
    Modal,
    TextInput,
    NumberInput,
    FileInput,
    Select,
    Badge,
    ActionIcon,
    Stack,
    Divider,
} from "@mantine/core"
import { notifications } from "@mantine/notifications"
import { useDisclosure } from "@mantine/hooks"
import { useState } from "react"
import { IconEdit, IconTrash, IconStar } from "@tabler/icons-react"
import axios from "axios"
import { useQueryClient } from "@tanstack/react-query"
import { openConfirmModal } from "@mantine/modals"

const stockOptions = [
    { value: "in-stock", label: "In Stock" },
    { value: "low-stock", label: "Low Stock" },
    { value: "out-of-stock", label: "Out of Stock" },
    { value: "pre-order", label: "Pre-Order" },
    { value: "discontinued", label: "Discontinued" },
]

export default function AdminProductCard({ product }: any) {
    const queryClient = useQueryClient()
    const [editOpened, { open: openEdit, close: closeEdit }] = useDisclosure(false)

    const [editName, setEditName] = useState(product.name)
    const [editCategory, setEditCategory] = useState(product.category)
    const [editStock, setEditStock] = useState(product.stock)
    const [editSize, setEditSize] = useState(product.size)
    const [editPrice, setEditPrice] = useState<number | undefined>(product.price)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [previewImage, setPreviewImage] = useState(product.image)
    const [loading, setLoading] = useState(false)

    const getStockBadgeColor = (stock: string) => {
        switch (stock) {
            case "in-stock":
                return "teal"
            case "low-stock":
                return "yellow"
            case "out-of-stock":
                return "red"
            case "pre-order":
                return "blue"
            case "discontinued":
                return "gray"
            default:
                return "gray"
        }
    }

    const handleDelete = async () => {
        try {
            await axios.delete(`https://gs-co-be.onrender.com/api/products/${product._id}`)
            notifications.show({
                title: "Product Deleted",
                message: "Product has been successfully removed",
                color: "green",
            })
            queryClient.invalidateQueries({ queryKey: ["products"] })
        } catch (err) {
            notifications.show({
                title: "Deletion Failed",
                message: "Unable to delete product. Please try again.",
                color: "red",
            })
        }
    }

    const confirmDelete = () => {
        openConfirmModal({
            title: "Confirm Product Deletion",
            children: (
                <Stack gap="md">
                    <Text size="sm" c="dimmed">
                        Are you sure you want to permanently delete{" "}
                        <Text span fw={600} c="dark">
                            {product.name}
                        </Text>
                        ?
                    </Text>
                    <Text size="xs" c="red">
                        This action cannot be undone and will remove all associated data.
                    </Text>
                </Stack>
            ),
            labels: { confirm: "Delete Product", cancel: "Keep Product" },
            confirmProps: {
                color: "red",
                variant: "filled",
                leftSection: <IconTrash size={16} />,
            },
            cancelProps: { variant: "subtle" },
            onConfirm: () => handleDelete(),
        })
    }

    const handleEdit = async () => {
        if (!editName) {
            notifications.show({
                title: "Validation Error",
                message: "Product name are required fields",
                color: "red",
            })
            return
        }

        setLoading(true)

        try {
            let imageUrl = previewImage

            if (imageFile) {
                const formData = new FormData()
                formData.append("file", imageFile)
                formData.append("upload_preset", "yatra-traders-preset")

                const cloudinaryRes = await axios.post("https://api.cloudinary.com/v1_1/dwcwe1zxz/image/upload", formData)

                imageUrl = cloudinaryRes.data.secure_url
            }

            await axios.put(`https://gs-co-be.onrender.com/api/products/${product._id}`, {
                name: editName,
                category: editCategory,
                size: editSize,
                stock: editStock,
                price: editPrice,
                image: imageUrl,
            })

            notifications.show({
                title: "Product Updated",
                message: "Changes have been saved successfully",
                color: "green",
            })

            queryClient.invalidateQueries({ queryKey: ["products"] })
            closeEdit()
        } catch (error) {
            notifications.show({
                title: "Update Failed",
                message: "Unable to save changes. Please try again.",
                color: "red",
            })
        } finally {
            setLoading(false)
        }
    }

    const handleFileChange = (file: File | null) => {
        setImageFile(file)
        if (file) {
            const reader = new FileReader()
            reader.onload = () => {
                if (typeof reader.result === "string") {
                    setPreviewImage(reader.result)
                }
            }
            reader.readAsDataURL(file)
        } else {
            setPreviewImage(product.image)
        }
    }

    return (
        <>
            <Card
                shadow="xl"
                padding={0}
                radius="xl"
                withBorder
                style={{
                    maxWidth: 340,
                    background: "linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)",
                    border: "1px solid #e2e8f0",
                    overflow: "hidden",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
                className="premium-product-card"
            >
                <Card.Section style={{ position: "relative" }}>
                    <Image
                        src={product.image || "/placeholder.svg"}
                        height={220}
                        alt={product.name}
                        fit="cover"
                        style={{
                            filter: "brightness(1.02) contrast(1.05)",
                        }}
                    />
                    <div
                        style={{
                            position: "absolute",
                            top: 12,
                            right: 12,
                            display: "flex",
                            gap: 8,
                        }}
                    >
                        <Badge
                            size="sm"
                            color={getStockBadgeColor(product.stock)}
                            variant="filled"
                            style={{
                                backdropFilter: "blur(8px)",
                                backgroundColor: `var(--mantine-color-${getStockBadgeColor(product.stock)}-6)`,
                                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                            }}
                        >
                            {stockOptions.find((opt) => opt.value === product.stock)?.label || product.stock}
                        </Badge>
                    </div>
                    <div
                        style={{
                            position: "absolute",
                            top: 12,
                            left: 12,
                        }}
                    >
                        <ActionIcon
                            size="sm"
                            variant="filled"
                            color="yellow"
                            style={{
                                backdropFilter: "blur(8px)",
                                backgroundColor: "rgba(255, 193, 7, 0.9)",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                            }}
                        >
                            <IconStar size={14} />
                        </ActionIcon>
                    </div>
                </Card.Section>

                <Stack gap="md" p="md">
                    <div>
                        <Group justify="space-between" align="center">
                            <Text
                                fw={700}
                                size="lg"
                                style={{
                                    color: "#1e293b",
                                    lineHeight: 1.3,
                                }}
                            >
                                {product.name}
                            </Text>

                            {product.size && (
                                <Badge
                                    size="md"
                                    color="orange"
                                    variant="outline"
                                    style={{
                                        textTransform: "none",
                                        fontWeight: 600,
                                        letterSpacing: "0.3px",
                                    }}
                                >
                                    {product.size}
                                </Badge>
                            )}
                        </Group>

                        <Text
                            size="sm"
                            c="dimmed"
                            tt="uppercase"
                            fw={500}
                            style={{ letterSpacing: "0.5px", marginTop: 4 }}
                        >
                            {product.category}
                        </Text>
                    </div>
                    <Divider color="#e2e8f0" />
                    {product.price > 0
                        && <Group justify="space-between" align="center">
                            <Text
                                fw={700}
                                size="xl"
                                style={{
                                    background: "linear-gradient(135deg, #0f172a 0%, #334155 100%)",
                                    backgroundClip: "text",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                }}
                            >
                                ₹{product.price?.toLocaleString()}
                            </Text>
                        </Group>
                    }

                    <Group grow>
                        <Button
                            variant="light"
                            color="blue"
                            leftSection={<IconEdit size={16} />}
                            onClick={openEdit}
                            style={{
                                background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
                                color: "#1e40af",
                                border: "1px solid #93c5fd",
                                fontWeight: 600,
                            }}
                        >
                            Edit
                        </Button>
                        <Button
                            variant="filled"
                            color="red"
                            leftSection={<IconTrash size={16} />}
                            onClick={confirmDelete}
                            style={{
                                background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
                                fontWeight: 600,
                            }}
                        >
                            Delete
                        </Button>
                    </Group>
                </Stack>
            </Card>

            <Modal
                opened={editOpened}
                onClose={closeEdit}
                title={
                    <Text fw={700} size="lg" style={{ color: "#1e293b" }}>
                        Edit Product Details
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
                        value={editName}
                        onChange={(e) => setEditName(e.currentTarget.value)}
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
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.currentTarget.value)}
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
                        value={editSize}
                        onChange={(e) => setEditSize(e.currentTarget.value)}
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
                        value={editStock}
                        onChange={(value) => setEditStock(value || "")}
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
                        value={editPrice}
                        onChange={(val) => (typeof val === "number" ? setEditPrice(val) : setEditPrice(undefined))}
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
                        placeholder="Upload new image"
                        accept="image/*"
                        onChange={handleFileChange}
                        styles={{
                            label: { fontWeight: 600, color: "#374151" },
                            input: {
                                borderColor: "#d1d5db",
                                "&:focus": { borderColor: "#3b82f6" },
                            },
                        }}
                    />

                    {previewImage && (
                        <Image
                            src={previewImage || "/placeholder.svg"}
                            height={200}
                            alt="Preview"
                            radius="md"
                            style={{
                                border: "1px solid #e2e8f0",
                            }}
                        />
                    )}

                    <Group justify="flex-end" mt="md">
                        <Button variant="subtle" color="gray" onClick={closeEdit}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleEdit}
                            loading={loading}
                            style={{
                                background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                                fontWeight: 600,
                            }}
                        >
                            Save Changes
                        </Button>
                    </Group>
                </Stack>
            </Modal>

            <style        >{`
        .premium-product-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }
      `}</style>
        </>
    )
}
