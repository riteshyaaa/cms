"use client";
import Editor from "@/components/Editor";

export default function DraftPage() {
    const handleSave = ({title, excerpt, content, category, keywords, metaDescription, status}) => {
        console.log(title, 'title');
    }

    return (
        <div className="p-8">
            <Editor onSave={handleSave} />
        </div>

    )
}