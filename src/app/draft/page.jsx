"use client";
import Editor from "@/components/Editor";

export default function DraftPage() {
    const handleSave = ({title, slug, ogimage, excerpt, content, category, keywords, metaDescription, status}) => {
        // console.log(title, slug, excerpt, content, category, keywords, metaDescription, status);
        console.log(ogimage, 'ogimage');
    }

    return (
        <div className="p-8">
            <Editor onSave={handleSave} />
        </div>

    )
}