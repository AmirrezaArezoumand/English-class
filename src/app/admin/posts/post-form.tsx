import { ActionForm } from "@/components/admin/action-form";
import { Field, StatusField } from "@/components/admin/field";
import { savePost } from "@/features/content/admin-actions";

type Post = { id: string; title: string; slug: string; summary: string; body: string; status: string };

export function PostForm({ post }: { post?: Post }) {
  return (
    <ActionForm action={savePost} submit={post ? "ذخیره" : "ساخت مطلب"}>
      {post && <input type="hidden" name="id" value={post.id} />}
      <Field name="title" label="عنوان" value={post?.title} max={120} required />
      <Field name="slug" label="نشانی (انگلیسی، مثل learn-phrasal-verbs)" value={post?.slug} max={80} required ltr />
      <Field name="summary" label="خلاصه" value={post?.summary} max={300} rows={2} required />
      <Field name="body" label="متن (خط خالی: بند تازه · ## تیتر · - فهرست)" value={post?.body} max={30000} rows={14} required />
      <StatusField value={post?.status} />
    </ActionForm>
  );
}
