--
-- PostgreSQL database dump
--

\restrict JD5SjBkapdy8PGIPdk0tJJu8k0mCMST7MxbclQ9CaWGNhb78DDJUzJeOSwL6CX2

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: CriteriaGroup; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."CriteriaGroup" AS ENUM (
    'quality',
    'delivery',
    'service',
    'general'
);


--
-- Name: MarketFormat; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."MarketFormat" AS ENUM (
    'lokal',
    'global'
);


--
-- Name: QuestionType; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."QuestionType" AS ENUM (
    'scale',
    'single_choice',
    'multiple_choice',
    'text_field',
    'text_area',
    'checkbox'
);


--
-- Name: SubmissionStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."SubmissionStatus" AS ENUM (
    'submitted',
    'reviewed'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: access_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.access_roles (
    code text NOT NULL,
    name text NOT NULL,
    locked boolean DEFAULT false NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id text NOT NULL,
    user_id text,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id text NOT NULL,
    changes jsonb,
    ip_address text,
    user_agent text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: product_questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_questions (
    id text NOT NULL,
    product_id text NOT NULL,
    question_id text NOT NULL,
    "order" integer NOT NULL,
    is_required boolean,
    question_text_override text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    category text DEFAULT ''::text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    market public."MarketFormat" NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_by text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    deleted_at timestamp(3) without time zone
);


--
-- Name: question_bank; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.question_bank (
    id text NOT NULL,
    code text NOT NULL,
    section text DEFAULT ''::text NOT NULL,
    question_text text NOT NULL,
    help_text text,
    type public."QuestionType" NOT NULL,
    criteria public."CriteriaGroup" DEFAULT 'general'::public."CriteriaGroup" NOT NULL,
    is_required boolean DEFAULT true NOT NULL,
    allow_na boolean DEFAULT true NOT NULL,
    scored boolean DEFAULT false NOT NULL,
    order_hint integer DEFAULT 0 NOT NULL,
    created_by text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    deleted_at timestamp(3) without time zone
);


--
-- Name: question_options; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.question_options (
    id text NOT NULL,
    question_id text NOT NULL,
    option_text text NOT NULL,
    option_value text NOT NULL,
    score integer,
    "order" integer NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: questionnaire_products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.questionnaire_products (
    id text NOT NULL,
    questionnaire_id text NOT NULL,
    product_id text NOT NULL,
    "order" integer NOT NULL
);


--
-- Name: questionnaire_questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.questionnaire_questions (
    id text NOT NULL,
    questionnaire_id text NOT NULL,
    question_id text NOT NULL,
    "order" integer NOT NULL
);


--
-- Name: questionnaires; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.questionnaires (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    format public."MarketFormat" NOT NULL,
    buyer_label text DEFAULT 'Buyer'::text NOT NULL,
    instruction text NOT NULL,
    weight_quality integer DEFAULT 40 NOT NULL,
    weight_delivery integer DEFAULT 30 NOT NULL,
    weight_service integer DEFAULT 30 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_by text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    deleted_at timestamp(3) without time zone
);


--
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_permissions (
    role text NOT NULL,
    permission text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: submission_answers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.submission_answers (
    id text NOT NULL,
    submission_id text NOT NULL,
    question_id text NOT NULL,
    product_id text,
    scope_key text NOT NULL,
    option_value text,
    answer_text text,
    answer_json jsonb,
    answer_boolean boolean,
    is_na boolean DEFAULT false NOT NULL,
    score integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: submission_product_skips; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.submission_product_skips (
    id text NOT NULL,
    submission_id text NOT NULL,
    product_id text NOT NULL
);


--
-- Name: submissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.submissions (
    id text NOT NULL,
    questionnaire_id text NOT NULL,
    submission_code text NOT NULL,
    customer_name text NOT NULL,
    country text DEFAULT ''::text NOT NULL,
    contact_name text DEFAULT ''::text NOT NULL,
    contact_email text DEFAULT ''::text NOT NULL,
    period_year integer NOT NULL,
    customer_note text,
    internal_note text,
    status public."SubmissionStatus" DEFAULT 'submitted'::public."SubmissionStatus" NOT NULL,
    submitted_by text,
    submitted_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    role text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    deleted_at timestamp(3) without time zone
);


--
-- Data for Name: access_roles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.access_roles (code, name, locked, created_at) FROM stdin;
super_admin	Super admin	t	2026-12-02 02:57:59.317
viewer	Viewer	f	2026-12-02 02:57:59.317
admin	Admin	f	2026-12-02 02:57:59.317
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.audit_logs (id, user_id, action, entity_type, entity_id, changes, ip_address, user_agent, created_at) FROM stdin;
e78fa2e8-10d0-4861-b559-198e3aa7da5a	38b3aa04-9a42-43b4-8497-27c759147de4	Create user	User	6a81d39f-79f9-4db3-8cea-4c16e72126eb	{"role": "viewer", "email": "audit.check@feedcust.test", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Cursor/3.32.24 Chrome/150.0.7871.250 Electron/43.8.9 Safari/537.36	2026-12-02 02:58:30.063
f6fb0c69-8a50-4c12-8677-e67f1dce9bf6	38b3aa04-9a42-43b4-8497-27c759147de4	Delete user	User	6a81d39f-79f9-4db3-8cea-4c16e72126eb	{"role": "viewer", "email": "audit.check@feedcust.test"}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Cursor/3.32.24 Chrome/150.0.7871.250 Electron/43.8.9 Safari/537.36	2026-12-02 02:59:54.452
554e35f2-4fb6-48de-9dea-2daaa193ca08	38b3aa04-9a42-43b4-8497-27c759147de4	Create role	Role	auditor	{"name": "Auditor", "permissions": ["reports.read", "audit.read"]}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Cursor/3.32.24 Chrome/150.0.7871.250 Electron/43.8.9 Safari/537.36	2026-12-02 03:00:27.283
f3f0ab99-c5b4-4be6-b821-ce52131e5a97	38b3aa04-9a42-43b4-8497-27c759147de4	Delete role	Role	auditor	{"name": "Auditor"}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Cursor/3.32.24 Chrome/150.0.7871.250 Electron/43.8.9 Safari/537.36	2026-12-02 03:00:41.318
d4c25e89-09e1-4c8f-96ff-45c3c47c1fd3	38b3aa04-9a42-43b4-8497-27c759147de4	Update user	User	38b3aa04-9a42-43b4-8497-27c759147de4	{"role": "super_admin", "email": "superadmin@fabnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:13:54.45
d0bfd55b-9056-40f6-a715-b3370cd017d6	38b3aa04-9a42-43b4-8497-27c759147de4	Update user	User	5119b8a2-e6ed-4197-9303-5887f7c3eac5	{"role": "viewer", "email": "hendra@abnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:15:17.307
f0821309-ca29-4003-8574-f612983c3e0c	38b3aa04-9a42-43b4-8497-27c759147de4	Update user	User	38b3aa04-9a42-43b4-8497-27c759147de4	{"role": "super_admin", "email": "superadmin@abnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:15:33.771
f7e8143a-bd84-4937-9c58-64d10eeceed5	38b3aa04-9a42-43b4-8497-27c759147de4	Update user	User	e26f7503-66f5-4e7c-8271-b4ceeb1ee3a3	{"role": "admin", "email": "henri@abnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:16:50.976
339a49e3-5e39-479b-bf13-6c3f6ac5f543	38b3aa04-9a42-43b4-8497-27c759147de4	Create user	User	b977a2fd-58cc-4609-a06a-5a6903cc2d12	{"role": "admin", "email": "sandra@abnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:17:26.593
f664e285-12e5-451c-a631-5f8e99543836	38b3aa04-9a42-43b4-8497-27c759147de4	Update user	User	38b3aa04-9a42-43b4-8497-27c759147de4	{"role": "super_admin", "email": "bubun@abnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:17:47.757
1e73044b-20a3-4b06-aa31-7ae033b40a4d	38b3aa04-9a42-43b4-8497-27c759147de4	Update role	Role	viewer	{"name": "Viewer", "permissions": ["menu.dashboard", "menu.products", "menu.questions", "menu.questionnaires", "menu.feedback", "reports.read"]}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:20:07.368
353f8ed4-a549-4c57-aea2-d59069f67cfa	38b3aa04-9a42-43b4-8497-27c759147de4	Update user	User	e26f7503-66f5-4e7c-8271-b4ceeb1ee3a3	{"role": "viewer", "email": "henri@abnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:20:27.681
1be32ea4-308f-465d-b17f-05f3c67dc63a	38b3aa04-9a42-43b4-8497-27c759147de4	Update user	User	5119b8a2-e6ed-4197-9303-5887f7c3eac5	{"role": "admin", "email": "hendra@abnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:20:33.211
1e301138-a297-4f88-9168-15830d28aa37	38b3aa04-9a42-43b4-8497-27c759147de4	Update role	Role	admin	{"name": "Admin", "permissions": ["menu.dashboard", "menu.products", "menu.questions", "menu.questionnaires", "menu.feedback", "reports.read", "products.write", "questions.write", "questionnaires.write", "submissions.review"]}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 03:22:23.63
7526d6d8-ee51-4f69-b71f-1f5e25ac709e	38b3aa04-9a42-43b4-8497-27c759147de4	Update user	User	38b3aa04-9a42-43b4-8497-27c759147de4	{"role": "super_admin", "email": "bubun@abnmedical.com", "active": true}	::1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	2026-12-02 09:28:57.858
\.


--
-- Data for Name: product_questions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product_questions (id, product_id, question_id, "order", is_required, question_text_override, created_at, updated_at) FROM stdin;
96fbb8a7-28f3-40a6-9eff-28f83e18c646	a2c8500c-4372-4e66-a4e2-76925b311dd4	7312b174-b3a8-4c2f-8f26-4f5158eb021a	1	t	\N	2026-11-30 08:22:06.654	2026-11-30 08:22:06.654
f7a62bff-0ba0-452d-88ab-81612f61837f	a2c8500c-4372-4e66-a4e2-76925b311dd4	9c8ba64e-052f-44ca-981d-ec6b8d07d544	2	t	\N	2026-11-30 08:22:06.654	2026-11-30 08:22:06.654
7ef5f59b-633e-4c7f-a094-85d5a8d5ba99	a2c8500c-4372-4e66-a4e2-76925b311dd4	6969a1b3-6192-4b71-bb29-4bb13279b9a1	3	t	\N	2026-11-30 08:22:06.654	2026-11-30 08:22:06.654
43b9ea1a-2331-4f54-86d3-182519b8dd57	c230a7e6-0ea6-4f57-a4f2-6538986ba44a	7312b174-b3a8-4c2f-8f26-4f5158eb021a	1	t	\N	2026-11-30 08:22:06.678	2026-11-30 08:22:06.678
aa951819-e4e0-4028-8ac2-faed795a00b2	c230a7e6-0ea6-4f57-a4f2-6538986ba44a	9c8ba64e-052f-44ca-981d-ec6b8d07d544	2	t	\N	2026-11-30 08:22:06.678	2026-11-30 08:22:06.678
e3c9e3bb-d70d-4163-a1e0-1c2a53e81125	c230a7e6-0ea6-4f57-a4f2-6538986ba44a	6969a1b3-6192-4b71-bb29-4bb13279b9a1	3	t	\N	2026-11-30 08:22:06.678	2026-11-30 08:22:06.678
f7e690ef-fa5e-4e50-ac96-abcce51dd9df	098e66f0-98ae-41f9-b0ba-d293e860436d	7312b174-b3a8-4c2f-8f26-4f5158eb021a	1	t	\N	2026-11-30 08:22:06.696	2026-11-30 08:22:06.696
9466fe26-6db1-4792-8048-748953e17865	098e66f0-98ae-41f9-b0ba-d293e860436d	9c8ba64e-052f-44ca-981d-ec6b8d07d544	2	t	\N	2026-11-30 08:22:06.696	2026-11-30 08:22:06.696
35fb4f80-0e1e-406a-a89f-fd2a7b1175a5	098e66f0-98ae-41f9-b0ba-d293e860436d	6969a1b3-6192-4b71-bb29-4bb13279b9a1	3	t	\N	2026-11-30 08:22:06.696	2026-11-30 08:22:06.696
a0ee98a9-9d33-43f3-b638-12806750cbe3	ca9ce286-6855-4002-9af3-b014d9bff07f	7312b174-b3a8-4c2f-8f26-4f5158eb021a	1	t	\N	2026-11-30 08:22:06.717	2026-11-30 08:22:06.717
416ec3e8-056d-4d79-9d95-39589fe49d1b	ca9ce286-6855-4002-9af3-b014d9bff07f	9c8ba64e-052f-44ca-981d-ec6b8d07d544	2	t	\N	2026-11-30 08:22:06.717	2026-11-30 08:22:06.717
dd820f70-739f-4ca1-a7f0-80ed16666210	ca9ce286-6855-4002-9af3-b014d9bff07f	6969a1b3-6192-4b71-bb29-4bb13279b9a1	3	t	\N	2026-11-30 08:22:06.717	2026-11-30 08:22:06.717
03b4d720-3ca9-422d-86f7-7b1a64eeecb3	6810991d-a14c-4563-9fe3-afabf068dd5f	7312b174-b3a8-4c2f-8f26-4f5158eb021a	1	t	\N	2026-11-30 08:22:06.737	2026-11-30 08:22:06.737
2c8c3261-9083-47d9-aaa4-3ff2585e0f7d	6810991d-a14c-4563-9fe3-afabf068dd5f	9c8ba64e-052f-44ca-981d-ec6b8d07d544	2	t	\N	2026-11-30 08:22:06.737	2026-11-30 08:22:06.737
5e858216-c4d3-4b20-80fa-b314df796769	6810991d-a14c-4563-9fe3-afabf068dd5f	6969a1b3-6192-4b71-bb29-4bb13279b9a1	3	t	\N	2026-11-30 08:22:06.737	2026-11-30 08:22:06.737
a883eea9-1307-4e89-8790-2f02fcdabf5b	de3af2c6-d980-47d4-9716-52232c1847d0	7312b174-b3a8-4c2f-8f26-4f5158eb021a	1	t	\N	2026-11-30 08:22:06.755	2026-11-30 08:22:06.755
67faa472-2e5f-4a79-970a-c35aac80f9d5	de3af2c6-d980-47d4-9716-52232c1847d0	9c8ba64e-052f-44ca-981d-ec6b8d07d544	2	t	\N	2026-11-30 08:22:06.755	2026-11-30 08:22:06.755
3d139dea-bfd2-4fe0-a186-0f2186da71a4	de3af2c6-d980-47d4-9716-52232c1847d0	6969a1b3-6192-4b71-bb29-4bb13279b9a1	3	t	\N	2026-11-30 08:22:06.755	2026-11-30 08:22:06.755
8878324e-6e6a-4299-83a5-00f6bdfec6a9	1020200d-06d5-4925-98f6-fa4a61d6aeab	7312b174-b3a8-4c2f-8f26-4f5158eb021a	1	t	\N	2026-11-30 08:22:06.774	2026-11-30 08:22:06.774
fd1fe93e-0c6a-4986-87b7-5e00fa89dcb0	1020200d-06d5-4925-98f6-fa4a61d6aeab	9c8ba64e-052f-44ca-981d-ec6b8d07d544	2	t	\N	2026-11-30 08:22:06.774	2026-11-30 08:22:06.774
4306c4d8-578e-4f8b-af25-1dafc99759a5	1020200d-06d5-4925-98f6-fa4a61d6aeab	6969a1b3-6192-4b71-bb29-4bb13279b9a1	3	t	\N	2026-11-30 08:22:06.774	2026-11-30 08:22:06.774
6d8cc238-7f31-4462-8603-95cb1f55dce2	d1df5db5-8cd7-480c-804d-ccc6ac9590bc	18b33007-9ed3-42e4-9433-1c10ff1e5a1f	1	t	\N	2026-11-30 08:22:06.811	2026-11-30 08:22:06.811
5e68abf3-090d-4570-ad36-57df09556d8a	d1df5db5-8cd7-480c-804d-ccc6ac9590bc	613cade0-908f-4cc9-97f2-83c214b24d38	2	t	\N	2026-11-30 08:22:06.811	2026-11-30 08:22:06.811
96fe8f9d-f3ad-4031-b0f9-135e508dfde9	d1df5db5-8cd7-480c-804d-ccc6ac9590bc	3c178132-7a80-4aff-9f50-ffb626357c57	3	t	\N	2026-11-30 08:22:06.811	2026-11-30 08:22:06.811
30b9ae68-64f8-4f03-b823-9674229a2d14	975970a0-d3ac-4e0f-a38a-fcb0aea56766	7312b174-b3a8-4c2f-8f26-4f5158eb021a	1	t	\N	2026-11-30 08:22:06.831	2026-11-30 08:22:06.831
6fbb3609-7936-4a98-b17c-8551d17161c0	975970a0-d3ac-4e0f-a38a-fcb0aea56766	9c8ba64e-052f-44ca-981d-ec6b8d07d544	2	t	\N	2026-11-30 08:22:06.831	2026-11-30 08:22:06.831
dfa883f6-c739-4d58-a7a1-01f054aa9279	975970a0-d3ac-4e0f-a38a-fcb0aea56766	6969a1b3-6192-4b71-bb29-4bb13279b9a1	3	t	\N	2026-11-30 08:22:06.831	2026-11-30 08:22:06.831
70c970bc-7e18-4cc1-bada-360af1174c0a	43dc075a-d0dc-43f7-a085-23fe123098c2	7312b174-b3a8-4c2f-8f26-4f5158eb021a	10	t	\N	2026-12-01 08:53:39.827	2026-12-01 08:53:39.827
a53c6d67-731a-422d-8b31-03301b4361f9	43dc075a-d0dc-43f7-a085-23fe123098c2	9c8ba64e-052f-44ca-981d-ec6b8d07d544	20	t	\N	2026-12-01 08:53:39.827	2026-12-01 08:53:39.827
ca3eb3a8-a567-4765-9fac-041f8955c797	43dc075a-d0dc-43f7-a085-23fe123098c2	6969a1b3-6192-4b71-bb29-4bb13279b9a1	30	t	\N	2026-12-01 08:53:39.827	2026-12-01 08:53:39.827
1d708924-94cd-4af8-a413-a2398e9bcf8c	d78a0279-6cf8-47e2-873f-2925addef8bb	7312b174-b3a8-4c2f-8f26-4f5158eb021a	10	t	\N	2026-12-01 08:58:56.156	2026-12-01 08:58:56.156
058cb7db-ddc0-4f9e-9e86-c3b423988a87	d78a0279-6cf8-47e2-873f-2925addef8bb	9c8ba64e-052f-44ca-981d-ec6b8d07d544	20	t	\N	2026-12-01 08:58:56.156	2026-12-01 08:58:56.156
f39909de-5718-4b78-8e5b-c91c3cabe11d	d78a0279-6cf8-47e2-873f-2925addef8bb	6969a1b3-6192-4b71-bb29-4bb13279b9a1	30	t	\N	2026-12-01 08:58:56.156	2026-12-01 08:58:56.156
6e8083b7-52aa-4fef-8e39-bc7ed550f706	770cc4e0-392d-4eab-9a0d-f85ce3be6b6f	7312b174-b3a8-4c2f-8f26-4f5158eb021a	10	t	\N	2026-12-01 09:03:58.462	2026-12-01 09:03:58.462
836894db-25b7-44e3-a416-91af58c10251	770cc4e0-392d-4eab-9a0d-f85ce3be6b6f	9c8ba64e-052f-44ca-981d-ec6b8d07d544	20	t	\N	2026-12-01 09:03:58.462	2026-12-01 09:03:58.462
a551ac78-d80b-4d0f-bd63-99a01b10fe93	770cc4e0-392d-4eab-9a0d-f85ce3be6b6f	6969a1b3-6192-4b71-bb29-4bb13279b9a1	30	t	\N	2026-12-01 09:03:58.462	2026-12-01 09:03:58.462
78a3889b-5f2c-4aac-a269-9e709b7580c5	6dc057ee-468f-4bb3-b138-8e33b6a84570	7312b174-b3a8-4c2f-8f26-4f5158eb021a	10	t	\N	2026-12-01 09:31:03.122	2026-12-01 09:31:03.122
7e290609-09f8-4eb4-87ce-cdaa04f7e877	6dc057ee-468f-4bb3-b138-8e33b6a84570	9c8ba64e-052f-44ca-981d-ec6b8d07d544	20	t	\N	2026-12-01 09:31:03.122	2026-12-01 09:31:03.122
29651420-4c91-49d1-94bd-603ff9516275	6dc057ee-468f-4bb3-b138-8e33b6a84570	6969a1b3-6192-4b71-bb29-4bb13279b9a1	30	t	\N	2026-12-01 09:31:03.122	2026-12-01 09:31:03.122
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.products (id, code, name, category, description, market, is_active, created_by, created_at, updated_at, deleted_at) FROM stdin;
a2c8500c-4372-4e66-a4e2-76925b311dd4	NL	Natural Latex Product	OEM	Natural Latex Product	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.638	2026-11-30 08:22:06.638	\N
c230a7e6-0ea6-4f57-a4f2-6538986ba44a	NP	Neoprene Product	OEM	Neoprene Product	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.669	2026-11-30 08:22:06.669	\N
098e66f0-98ae-41f9-b0ba-d293e860436d	PVC	PVC Product	OEM	PVC Product	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.687	2026-11-30 08:22:06.687	\N
ca9ce286-6855-4002-9af3-b014d9bff07f	CUFF	Cuff Products	OEM	Cuff Products	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.706	2026-11-30 08:22:06.706	\N
6810991d-a14c-4563-9fe3-afabf068dd5f	BLC	Bladderless Cuff Product	OEM	Bladderless Cuff Product	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.726	2026-11-30 08:22:06.726	\N
de3af2c6-d980-47d4-9716-52232c1847d0	CASE	Case Products (Carrying Case, Vinyl Zipper Case, Medical Bag)	OEM	Case Products (Carrying Case, Vinyl Zipper Case, Medical Bag)	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.746	2026-11-30 08:22:06.746	\N
1020200d-06d5-4925-98f6-fa4a61d6aeab	METAL	Metal Product (Valve and Connector)	OEM	Metal Product (Valve and Connector)	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.765	2026-11-30 08:22:06.765	\N
975970a0-d3ac-4e0f-a38a-fcb0aea56766	SPH	Sphygmomanometer / Aneroid BP Kit	Lokal	Sphygmomanometer / Aneroid BP Kit	lokal	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.822	2026-11-30 08:22:06.822	\N
43dc075a-d0dc-43f7-a085-23fe123098c2	STH	Stethoscope	Lokal	Stethoscope	lokal	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.84	2026-11-30 08:22:06.84	\N
d78a0279-6cf8-47e2-873f-2925addef8bb	MISC	Miscellaneous Products (Penlight, Thermometer, Infusion Press Cuff)	Lokal	Miscellaneous Products (Penlight, Thermometer, Infusion Press Cuff)	lokal	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.86	2026-11-30 08:22:06.86	\N
770cc4e0-392d-4eab-9a0d-f85ce3be6b6f	PART	Replacement Parts (Cuff with Bladder, Cuff only, Bladder only, Valve, Gauge)	Lokal	Replacement Parts (Cuff with Bladder, Cuff only, Bladder only, Valve, Gauge)	lokal	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.879	2026-11-30 09:09:31.043	\N
6dc057ee-468f-4bb3-b138-8e33b6a84570	ABK	Aneroid BP Kit Product	OEM	Aneroid BP Kit Product	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.784	2026-12-01 02:14:37.822	\N
2ef950eb-bd50-4e5d-8c99-834930b270ae	TS-181-LB	ABN™ TOONSCOPE	Stethoscope		global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-12-01 02:17:24.556	2026-12-01 02:17:24.556	\N
d1df5db5-8cd7-480c-804d-ccc6ac9590bc	BAR	Barcode and Labeling Product	OEM	Barcode and Labeling Product	global	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.802	2026-12-01 09:29:03.056	\N
\.


--
-- Data for Name: question_bank; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.question_bank (id, code, section, question_text, help_text, type, criteria, is_required, allow_na, scored, order_hint, created_by, created_at, updated_at, deleted_at) FROM stdin;
46413e49-93ff-482d-8d3b-9fcb54586ef8	Q-NOTE	Comment	Suggestion or other comment	\N	text_area	general	f	f	f	90	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.597	2026-11-30 08:22:06.597	\N
3dad84c4-7952-461a-87e8-7d58b96cda95	Q-CONTACT	Comment	The company may contact me about this feedback	\N	checkbox	general	f	f	f	110	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.628	2026-11-30 08:22:06.628	\N
7312b174-b3a8-4c2f-8f26-4f5158eb021a	Q-APPEAR	Product	Product appearance	\N	scale	quality	t	f	t	10	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.279	2026-12-01 09:00:46.469	\N
9c8ba64e-052f-44ca-981d-ec6b8d07d544	Q-DURAB	Product	Product durability & performance	\N	scale	quality	t	f	t	20	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.314	2026-12-01 09:01:05.599	\N
6969a1b3-6192-4b71-bb29-4bb13279b9a1	Q-PACK	Product	Product packaging	\N	scale	quality	t	f	t	30	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.337	2026-12-01 09:01:15.111	\N
373cd255-952a-428e-b57d-293081b1f8b9	Q-DEL-TIME	Delivery	Delivery time commitment	\N	scale	delivery	t	f	t	20	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.443	2026-12-01 09:10:40.907	\N
12e380f5-dbdd-469e-a942-355bf93d5b60	Q-DEL-ACC	Delivery	Acceptance on delivery request	\N	scale	delivery	t	f	t	10	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.422	2026-12-01 09:11:11.207	\N
842b82ad-09ce-4179-b90d-eb8e60a2de45	Q-DEL-SHIP	Delivery	Shipping arrangement	\N	scale	delivery	t	f	t	30	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.463	2026-12-01 09:12:02.24	\N
7f7c2b7d-f134-4274-b2c5-3b11928777c3	Q-DEL-PO	Delivery	The received goods conform to the PO, either items or quantities	\N	scale	delivery	t	f	t	40	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.483	2026-12-01 09:12:33.964	\N
8a104484-bf63-4649-91b4-4638b9be5c13	Q-DEL-DOC	Delivery	No discrepancy on shipping documents	\N	scale	delivery	t	f	t	50	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.508	2026-12-01 09:12:48.24	\N
08b155cd-fd86-4165-9e15-deb50c36bcd2	Q-SVC-PO	Service	Handling on purchase order, correspondences and communications	\N	scale	service	t	f	t	10	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.529	2026-12-01 09:13:30.399	\N
ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	Q-SVC-COMP	Service	Handling on product complaint	\N	scale	service	t	f	t	20	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.551	2026-12-01 09:13:39.862	\N
75dcf336-4a6d-403f-9191-8191ff14c4a9	Q-SVC-REG	Service	Regulatory compliance (Agreement, LOA, FSC, other requirements)	\N	scale	service	t	f	t	30	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.574	2026-12-01 09:13:48.09	\N
18b33007-9ed3-42e4-9433-1c10ff1e5a1f	Q-BAR-REQ	Product	Fulfilling requirement	\N	scale	quality	t	f	t	40	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.361	2026-12-01 09:28:46.727	\N
613cade0-908f-4cc9-97f2-83c214b24d38	Q-BAR-CONF	Product	Conformity	\N	scale	quality	t	f	t	50	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.381	2026-12-01 09:29:43.816	\N
3c178132-7a80-4aff-9f50-ffb626357c57	Q-BAR-QUAL	Product	Quality	\N	scale	quality	t	f	t	60	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.401	2026-12-01 09:31:37.141	\N
90060ff9-d24d-4dce-9425-638bfe858d6b	Q-CHANNEL	Comment	How did you receive product information?	You may select more than one.	multiple_choice	general	f	f	f	100	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.607	2026-11-30 08:22:06.607	\N
\.


--
-- Data for Name: question_options; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.question_options (id, question_id, option_text, option_value, score, "order", created_at, updated_at) FROM stdin;
4f952a6d-80d8-4979-92f0-e90b7027a147	613cade0-908f-4cc9-97f2-83c214b24d38	Excellent	A	50	1	2026-12-01 09:29:43.83	2026-12-01 09:29:43.83
5da8411d-df94-4f30-8e58-f11ab9b38240	613cade0-908f-4cc9-97f2-83c214b24d38	Very Good	B	40	2	2026-12-01 09:29:43.83	2026-12-01 09:29:43.83
73329382-0f91-46e0-bb18-6061b90fd64f	613cade0-908f-4cc9-97f2-83c214b24d38	Good	C	30	3	2026-12-01 09:29:43.83	2026-12-01 09:29:43.83
dee3bc3e-b6e8-4df6-874d-56fff61cd32b	613cade0-908f-4cc9-97f2-83c214b24d38	Fair	D	20	4	2026-12-01 09:29:43.83	2026-12-01 09:29:43.83
84f5c98d-10be-4657-ab9a-90cf4598c081	613cade0-908f-4cc9-97f2-83c214b24d38	Poor	E	10	5	2026-12-01 09:29:43.83	2026-12-01 09:29:43.83
89d14eb4-142f-4d3c-be2f-516142fac43b	3c178132-7a80-4aff-9f50-ffb626357c57	Excellent	A	50	1	2026-12-01 09:31:37.154	2026-12-01 09:31:37.154
324bbc2c-3e6c-4b25-95fc-cbe082003a4a	3c178132-7a80-4aff-9f50-ffb626357c57	Very Good	B	40	2	2026-12-01 09:31:37.154	2026-12-01 09:31:37.154
30b87b01-3bd0-4d0a-9981-a6f81115b60a	3c178132-7a80-4aff-9f50-ffb626357c57	Good	C	30	3	2026-12-01 09:31:37.154	2026-12-01 09:31:37.154
c96a741f-1684-4a27-b5b4-59e11eed5a51	3c178132-7a80-4aff-9f50-ffb626357c57	Fair	D	20	4	2026-12-01 09:31:37.154	2026-12-01 09:31:37.154
7dff65a1-46f9-4752-b401-245a1735543b	3c178132-7a80-4aff-9f50-ffb626357c57	Poor	E	10	5	2026-12-01 09:31:37.154	2026-12-01 09:31:37.154
ad35a720-e6aa-44ae-b0ed-65ce4cf718f5	90060ff9-d24d-4dce-9425-638bfe858d6b	Sales visit	sales	\N	1	2026-11-30 08:22:06.617	2026-11-30 08:22:06.617
78467d67-450c-451a-9b82-12ddb61de772	90060ff9-d24d-4dce-9425-638bfe858d6b	Email	email	\N	2	2026-11-30 08:22:06.617	2026-11-30 08:22:06.617
f68e04c6-9ba3-4494-b297-ae7a8d62434e	90060ff9-d24d-4dce-9425-638bfe858d6b	Exhibition	exhibition	\N	3	2026-11-30 08:22:06.617	2026-11-30 08:22:06.617
12bfaa06-30d3-4001-91be-b33d0a596b60	7312b174-b3a8-4c2f-8f26-4f5158eb021a	Excellent	A	50	1	2026-12-01 09:00:46.487	2026-12-01 09:00:46.487
9807cb36-6cde-4cb5-9ed3-ebbb4f6c5eb5	7312b174-b3a8-4c2f-8f26-4f5158eb021a	Very Good	B	40	2	2026-12-01 09:00:46.487	2026-12-01 09:00:46.487
ac2589a1-3406-41f6-834d-b5726c2673d8	7312b174-b3a8-4c2f-8f26-4f5158eb021a	Good	C	30	3	2026-12-01 09:00:46.487	2026-12-01 09:00:46.487
b6ca4770-c86d-4a00-b483-38cc1841f7d4	7312b174-b3a8-4c2f-8f26-4f5158eb021a	Fair	D	20	4	2026-12-01 09:00:46.487	2026-12-01 09:00:46.487
b95a1ae1-543b-441b-9f9d-a0bdf5f5110d	7312b174-b3a8-4c2f-8f26-4f5158eb021a	Poor	E	10	5	2026-12-01 09:00:46.487	2026-12-01 09:00:46.487
5763745a-a636-4d3e-a44c-e613f2e673ec	9c8ba64e-052f-44ca-981d-ec6b8d07d544	Excellent	A	50	1	2026-12-01 09:01:05.612	2026-12-01 09:01:05.612
76c5a961-fe18-4935-ac01-bb57020488cf	9c8ba64e-052f-44ca-981d-ec6b8d07d544	Very Good	B	40	2	2026-12-01 09:01:05.612	2026-12-01 09:01:05.612
9c614453-27c7-4c8f-b2ea-1a13278cc9a9	9c8ba64e-052f-44ca-981d-ec6b8d07d544	Good	C	30	3	2026-12-01 09:01:05.612	2026-12-01 09:01:05.612
5e5f082d-44ee-4a37-b513-618cb2406a30	9c8ba64e-052f-44ca-981d-ec6b8d07d544	Fair	D	20	4	2026-12-01 09:01:05.612	2026-12-01 09:01:05.612
5988b68f-a2e8-41de-961b-0b67316669f8	9c8ba64e-052f-44ca-981d-ec6b8d07d544	Poor	E	10	5	2026-12-01 09:01:05.612	2026-12-01 09:01:05.612
62d9cb7c-e2ae-4b6b-9fe6-414fd0fea83c	6969a1b3-6192-4b71-bb29-4bb13279b9a1	Excellent	A	50	1	2026-12-01 09:01:15.124	2026-12-01 09:01:15.124
8c516e1d-d1e7-4616-b0c9-bdd891c756dd	6969a1b3-6192-4b71-bb29-4bb13279b9a1	Very Good	B	40	2	2026-12-01 09:01:15.124	2026-12-01 09:01:15.124
991b40dc-068e-4405-9918-fb24ebf3c1a7	6969a1b3-6192-4b71-bb29-4bb13279b9a1	Good	C	30	3	2026-12-01 09:01:15.124	2026-12-01 09:01:15.124
5ac09048-0433-4075-9338-7d69cdce85c3	6969a1b3-6192-4b71-bb29-4bb13279b9a1	Fair	D	20	4	2026-12-01 09:01:15.124	2026-12-01 09:01:15.124
1774ad68-7aec-470f-8d24-b20d86a98e61	6969a1b3-6192-4b71-bb29-4bb13279b9a1	Poor	E	10	5	2026-12-01 09:01:15.124	2026-12-01 09:01:15.124
546521fa-9b70-4e5c-8e63-e2889ce631ab	373cd255-952a-428e-b57d-293081b1f8b9	Excellent	A	50	1	2026-12-01 09:10:40.926	2026-12-01 09:10:40.926
26b94c1a-ced5-44db-b475-9242cb3596b6	373cd255-952a-428e-b57d-293081b1f8b9	Very Good	B	40	2	2026-12-01 09:10:40.926	2026-12-01 09:10:40.926
9880b798-b235-4964-b3dd-989215b48f63	373cd255-952a-428e-b57d-293081b1f8b9	Good	C	30	3	2026-12-01 09:10:40.926	2026-12-01 09:10:40.926
cc3fb828-9351-4c2c-9d20-d8385f657c4f	373cd255-952a-428e-b57d-293081b1f8b9	Fair	D	20	4	2026-12-01 09:10:40.926	2026-12-01 09:10:40.926
e0a0c703-0006-4965-b7bb-2f26e00b8b0a	373cd255-952a-428e-b57d-293081b1f8b9	Poor	E	10	5	2026-12-01 09:10:40.926	2026-12-01 09:10:40.926
77f729d1-6259-49e6-84fa-946cf7963153	12e380f5-dbdd-469e-a942-355bf93d5b60	Excellent	A	50	1	2026-12-01 09:11:11.22	2026-12-01 09:11:11.22
50d25546-e5ff-4342-8d75-df8f8fa1cae9	12e380f5-dbdd-469e-a942-355bf93d5b60	Very Good	B	40	2	2026-12-01 09:11:11.22	2026-12-01 09:11:11.22
52da1cf9-d7ac-4568-ace4-2dc46c4f8648	12e380f5-dbdd-469e-a942-355bf93d5b60	Good	C	30	3	2026-12-01 09:11:11.22	2026-12-01 09:11:11.22
f5f0e84a-4a6e-46ab-ad4f-88240df3864c	12e380f5-dbdd-469e-a942-355bf93d5b60	Fair	D	20	4	2026-12-01 09:11:11.22	2026-12-01 09:11:11.22
a5aba238-3c30-4be2-b1f8-214563125fa9	12e380f5-dbdd-469e-a942-355bf93d5b60	Poor	E	10	5	2026-12-01 09:11:11.22	2026-12-01 09:11:11.22
a45fb2bc-256f-41dc-9929-a3d978cbd6bb	842b82ad-09ce-4179-b90d-eb8e60a2de45	Excellent	A	50	1	2026-12-01 09:12:02.257	2026-12-01 09:12:02.257
b3e23642-a558-458e-b833-54078b828b63	842b82ad-09ce-4179-b90d-eb8e60a2de45	Very Good	B	40	2	2026-12-01 09:12:02.257	2026-12-01 09:12:02.257
c997cff1-99da-484d-a59f-f034021143a0	842b82ad-09ce-4179-b90d-eb8e60a2de45	Good	C	30	3	2026-12-01 09:12:02.257	2026-12-01 09:12:02.257
918ad9b5-c16f-445e-99b4-5c08071fffca	842b82ad-09ce-4179-b90d-eb8e60a2de45	Fair	D	20	4	2026-12-01 09:12:02.257	2026-12-01 09:12:02.257
ae48a551-ac91-4129-b197-f5ee51539660	842b82ad-09ce-4179-b90d-eb8e60a2de45	Poor	E	10	5	2026-12-01 09:12:02.257	2026-12-01 09:12:02.257
5f624d00-513e-45db-95f5-9cb690cebe14	7f7c2b7d-f134-4274-b2c5-3b11928777c3	Excellent	A	50	1	2026-12-01 09:12:33.977	2026-12-01 09:12:33.977
32067d24-8806-4d1f-b390-b068f45b485a	7f7c2b7d-f134-4274-b2c5-3b11928777c3	Very Good	B	40	2	2026-12-01 09:12:33.977	2026-12-01 09:12:33.977
83d6aee0-b558-4ebd-b4f8-88fb4cd5c302	7f7c2b7d-f134-4274-b2c5-3b11928777c3	Good	C	30	3	2026-12-01 09:12:33.977	2026-12-01 09:12:33.977
a6c34446-6650-4824-8444-6cc9b2e8bc16	7f7c2b7d-f134-4274-b2c5-3b11928777c3	Fair	D	20	4	2026-12-01 09:12:33.977	2026-12-01 09:12:33.977
c4f2fba1-f846-4744-97d5-e731ccb0c7ee	7f7c2b7d-f134-4274-b2c5-3b11928777c3	Poor	E	10	5	2026-12-01 09:12:33.977	2026-12-01 09:12:33.977
6329be3a-e741-404b-a6e1-5f5c318646dc	8a104484-bf63-4649-91b4-4638b9be5c13	Excellent	A	50	1	2026-12-01 09:12:48.253	2026-12-01 09:12:48.253
d5bd9d4a-8b23-4ae2-bdbf-5bd80075d2fd	8a104484-bf63-4649-91b4-4638b9be5c13	Very Good	B	40	2	2026-12-01 09:12:48.253	2026-12-01 09:12:48.253
7c39750c-264b-4b2d-b05e-c769d230ec42	8a104484-bf63-4649-91b4-4638b9be5c13	Good	C	30	3	2026-12-01 09:12:48.253	2026-12-01 09:12:48.253
3227e587-084c-4110-bc26-2a18efd073fe	8a104484-bf63-4649-91b4-4638b9be5c13	Fair	D	20	4	2026-12-01 09:12:48.253	2026-12-01 09:12:48.253
47548af9-1040-445a-87ec-e60d79054e40	8a104484-bf63-4649-91b4-4638b9be5c13	Poor	E	10	5	2026-12-01 09:12:48.253	2026-12-01 09:12:48.253
e2fd89a9-cab4-401a-8fd4-f034f1378f6a	08b155cd-fd86-4165-9e15-deb50c36bcd2	Excellent	A	50	1	2026-12-01 09:13:30.412	2026-12-01 09:13:30.412
a0c996fe-387f-4fc3-af91-162a5d8d5b7e	08b155cd-fd86-4165-9e15-deb50c36bcd2	Very Good	B	40	2	2026-12-01 09:13:30.412	2026-12-01 09:13:30.412
1ea1a70e-5f7b-4239-b4da-3a286f75db2e	08b155cd-fd86-4165-9e15-deb50c36bcd2	Good	C	30	3	2026-12-01 09:13:30.412	2026-12-01 09:13:30.412
0e230c42-576d-4d09-bee4-60c0ecf5ae33	08b155cd-fd86-4165-9e15-deb50c36bcd2	Fair	D	20	4	2026-12-01 09:13:30.412	2026-12-01 09:13:30.412
bee5d7c1-4aed-4ff6-b61c-8368c5dfd558	08b155cd-fd86-4165-9e15-deb50c36bcd2	Poor	E	10	5	2026-12-01 09:13:30.412	2026-12-01 09:13:30.412
4ba4ddde-8d51-4cdf-a7b7-73d5682b4952	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	Excellent	A	50	1	2026-12-01 09:13:39.876	2026-12-01 09:13:39.876
0b5cbe01-21a5-43c1-8350-03a7209b887f	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	Very Good	B	40	2	2026-12-01 09:13:39.876	2026-12-01 09:13:39.876
2200f9ea-571c-4cc3-9ff1-149ea95234de	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	Good	C	30	3	2026-12-01 09:13:39.876	2026-12-01 09:13:39.876
b07ded33-9d02-4b31-85d5-b1dd6020c599	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	Fair	D	20	4	2026-12-01 09:13:39.876	2026-12-01 09:13:39.876
7f896ac4-9417-4bc0-9337-dcdc5e744254	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	Poor	E	10	5	2026-12-01 09:13:39.876	2026-12-01 09:13:39.876
a8dd5490-f968-4475-9c50-9c9ab1f0b6b5	75dcf336-4a6d-403f-9191-8191ff14c4a9	Excellent	A	50	1	2026-12-01 09:13:48.103	2026-12-01 09:13:48.103
0a508782-122f-40de-b44a-3581ccc5ff98	75dcf336-4a6d-403f-9191-8191ff14c4a9	Very Good	B	40	2	2026-12-01 09:13:48.103	2026-12-01 09:13:48.103
d5a48461-9395-46cc-b13e-b82b70415d7b	75dcf336-4a6d-403f-9191-8191ff14c4a9	Good	C	30	3	2026-12-01 09:13:48.103	2026-12-01 09:13:48.103
a1c513cf-c59e-4992-8d85-ec58ce280f9d	75dcf336-4a6d-403f-9191-8191ff14c4a9	Fair	D	20	4	2026-12-01 09:13:48.103	2026-12-01 09:13:48.103
0a023071-6c82-4173-942b-4668a134c691	75dcf336-4a6d-403f-9191-8191ff14c4a9	Poor	E	10	5	2026-12-01 09:13:48.103	2026-12-01 09:13:48.103
c61fffab-596d-4037-a90a-8c027f1c109d	18b33007-9ed3-42e4-9433-1c10ff1e5a1f	Excellent	A	50	1	2026-12-01 09:28:46.744	2026-12-01 09:28:46.744
c1f1c861-b046-4bf9-a496-c23cf2357495	18b33007-9ed3-42e4-9433-1c10ff1e5a1f	Very Good	B	40	2	2026-12-01 09:28:46.744	2026-12-01 09:28:46.744
ff177aec-3c23-4eca-ba36-629a157be29a	18b33007-9ed3-42e4-9433-1c10ff1e5a1f	Good	C	30	3	2026-12-01 09:28:46.744	2026-12-01 09:28:46.744
f20255eb-86e3-4439-9808-1127b65cebee	18b33007-9ed3-42e4-9433-1c10ff1e5a1f	Fair	D	20	4	2026-12-01 09:28:46.744	2026-12-01 09:28:46.744
7d4b054d-8864-4c46-a021-86c6ce4acff9	18b33007-9ed3-42e4-9433-1c10ff1e5a1f	Poor	E	10	5	2026-12-01 09:28:46.744	2026-12-01 09:28:46.744
\.


--
-- Data for Name: questionnaire_products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.questionnaire_products (id, questionnaire_id, product_id, "order") FROM stdin;
a4594e01-4154-4394-b961-74e116381b7d	9615ed49-73ca-41b9-8646-5ea6c961f01d	6dc057ee-468f-4bb3-b138-8e33b6a84570	80
97a47a44-bfb6-458e-bfd7-572d102a78b2	9615ed49-73ca-41b9-8646-5ea6c961f01d	d1df5db5-8cd7-480c-804d-ccc6ac9590bc	90
37737c21-0db9-46e4-a165-da68798ee309	9615ed49-73ca-41b9-8646-5ea6c961f01d	6810991d-a14c-4563-9fe3-afabf068dd5f	50
913ffebc-6b0e-4b79-a71c-605329bf1adb	9615ed49-73ca-41b9-8646-5ea6c961f01d	de3af2c6-d980-47d4-9716-52232c1847d0	60
b5db1421-c0b2-441b-8b3d-8f9a39d774e5	9615ed49-73ca-41b9-8646-5ea6c961f01d	ca9ce286-6855-4002-9af3-b014d9bff07f	40
c05aff34-96c8-4141-b5fd-345e6d0f4572	9615ed49-73ca-41b9-8646-5ea6c961f01d	1020200d-06d5-4925-98f6-fa4a61d6aeab	70
006c4582-8441-4a93-90ea-0a55933f230c	9615ed49-73ca-41b9-8646-5ea6c961f01d	a2c8500c-4372-4e66-a4e2-76925b311dd4	10
7a00224a-9869-40c0-9712-6a1522f31c9d	9615ed49-73ca-41b9-8646-5ea6c961f01d	c230a7e6-0ea6-4f57-a4f2-6538986ba44a	20
2a99beaa-2285-4c8f-bc72-4114adb7a798	9615ed49-73ca-41b9-8646-5ea6c961f01d	098e66f0-98ae-41f9-b0ba-d293e860436d	30
20135670-637d-48c7-8c77-6eb9aa857c3d	4cfeea77-ba22-40d0-8705-821036196c27	d78a0279-6cf8-47e2-873f-2925addef8bb	30
b2be7038-f855-4629-bd1a-42311de85319	4cfeea77-ba22-40d0-8705-821036196c27	770cc4e0-392d-4eab-9a0d-f85ce3be6b6f	40
1a89987d-36d3-4389-b749-8e28aac0b5e4	4cfeea77-ba22-40d0-8705-821036196c27	975970a0-d3ac-4e0f-a38a-fcb0aea56766	10
df6320fe-21e8-4b0c-8396-a66af5b17812	4cfeea77-ba22-40d0-8705-821036196c27	43dc075a-d0dc-43f7-a085-23fe123098c2	20
\.


--
-- Data for Name: questionnaire_questions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.questionnaire_questions (id, questionnaire_id, question_id, "order") FROM stdin;
f675243b-33ba-4c34-87e5-2c7b74eacd7b	4cfeea77-ba22-40d0-8705-821036196c27	12e380f5-dbdd-469e-a942-355bf93d5b60	1
cd1a0a32-bf55-48da-8d34-ce32df4c4c32	4cfeea77-ba22-40d0-8705-821036196c27	373cd255-952a-428e-b57d-293081b1f8b9	2
3e4a39ae-8adf-4ecd-aed6-41a3fc85628b	4cfeea77-ba22-40d0-8705-821036196c27	842b82ad-09ce-4179-b90d-eb8e60a2de45	3
4760ee0e-bd1c-424a-ab27-580765b95a6c	4cfeea77-ba22-40d0-8705-821036196c27	7f7c2b7d-f134-4274-b2c5-3b11928777c3	4
5de8e7cf-7368-43b4-bd60-9e7efd569349	4cfeea77-ba22-40d0-8705-821036196c27	8a104484-bf63-4649-91b4-4638b9be5c13	5
eb65b1c4-ca44-4106-a0c7-cd8ffb940ba7	4cfeea77-ba22-40d0-8705-821036196c27	08b155cd-fd86-4165-9e15-deb50c36bcd2	6
e4bf13c0-a8b0-4110-ab0e-a1dfbfd0b840	4cfeea77-ba22-40d0-8705-821036196c27	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	7
78c9fc9a-fd4f-41fc-9a99-e622154aaa41	4cfeea77-ba22-40d0-8705-821036196c27	75dcf336-4a6d-403f-9191-8191ff14c4a9	8
8f257327-6584-4e10-8cfc-56007afad70c	9615ed49-73ca-41b9-8646-5ea6c961f01d	12e380f5-dbdd-469e-a942-355bf93d5b60	10
096cb05e-2d7a-4808-bb72-c39c8b848d1a	9615ed49-73ca-41b9-8646-5ea6c961f01d	842b82ad-09ce-4179-b90d-eb8e60a2de45	30
8a837da6-121d-4137-876e-2316dacc79a9	9615ed49-73ca-41b9-8646-5ea6c961f01d	7f7c2b7d-f134-4274-b2c5-3b11928777c3	40
c1eea600-9492-441d-b9b3-06c6485d0dca	9615ed49-73ca-41b9-8646-5ea6c961f01d	8a104484-bf63-4649-91b4-4638b9be5c13	50
62cdf629-d23c-4388-b5b6-39450bbc0697	9615ed49-73ca-41b9-8646-5ea6c961f01d	08b155cd-fd86-4165-9e15-deb50c36bcd2	10
ec1ff806-56ab-4913-9bc3-289da30cee60	9615ed49-73ca-41b9-8646-5ea6c961f01d	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	20
\.


--
-- Data for Name: questionnaires; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.questionnaires (id, code, name, format, buyer_label, instruction, weight_quality, weight_delivery, weight_service, is_active, created_by, created_at, updated_at, deleted_at) FROM stdin;
4cfeea77-ba22-40d0-8705-821036196c27	abn-lokal	Customer Satisfaction Questionnaire II	lokal	Buyer	Please fill the questionnaire on the product that you purchase from us by choosing the appropriate answer. Mark N/A for products you did not buy.	40	30	30	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.948	2026-12-01 09:11:37.915	\N
9615ed49-73ca-41b9-8646-5ea6c961f01d	oem-global	Customer Satisfaction Questionnaire I	global	OEM Buyer	Please fill the questionnaire on the product that you purchase from us by choosing the appropriate answer. Mark N/A for products you did not buy.	40	30	30	t	38b3aa04-9a42-43b4-8497-27c759147de4	2026-11-30 08:22:06.899	2026-12-01 09:33:06.662	\N
\.


--
-- Data for Name: role_permissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.role_permissions (role, permission, created_at) FROM stdin;
super_admin	menu.dashboard	2026-12-02 02:57:59.452
super_admin	menu.products	2026-12-02 02:57:59.452
super_admin	menu.questions	2026-12-02 02:57:59.452
super_admin	menu.questionnaires	2026-12-02 02:57:59.452
super_admin	menu.feedback	2026-12-02 02:57:59.452
super_admin	reports.read	2026-12-02 02:57:59.452
super_admin	users.read	2026-12-02 02:57:59.452
super_admin	users.write	2026-12-02 02:57:59.452
super_admin	audit.read	2026-12-02 02:57:59.452
super_admin	products.write	2026-12-02 02:57:59.452
super_admin	questions.write	2026-12-02 02:57:59.452
super_admin	questionnaires.write	2026-12-02 02:57:59.452
super_admin	submissions.review	2026-12-02 02:57:59.452
viewer	menu.dashboard	2026-12-02 03:20:07.347
viewer	menu.products	2026-12-02 03:20:07.347
viewer	menu.questions	2026-12-02 03:20:07.347
viewer	menu.questionnaires	2026-12-02 03:20:07.347
viewer	menu.feedback	2026-12-02 03:20:07.347
viewer	reports.read	2026-12-02 03:20:07.347
admin	menu.dashboard	2026-12-02 03:22:23.614
admin	menu.products	2026-12-02 03:22:23.614
admin	menu.questions	2026-12-02 03:22:23.614
admin	menu.questionnaires	2026-12-02 03:22:23.614
admin	menu.feedback	2026-12-02 03:22:23.614
admin	reports.read	2026-12-02 03:22:23.614
admin	products.write	2026-12-02 03:22:23.614
admin	questions.write	2026-12-02 03:22:23.614
admin	questionnaires.write	2026-12-02 03:22:23.614
admin	submissions.review	2026-12-02 03:22:23.614
\.


--
-- Data for Name: submission_answers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.submission_answers (id, submission_id, question_id, product_id, scope_key, option_value, answer_text, answer_json, answer_boolean, is_na, score, created_at, updated_at) FROM stdin;
5fa265bd-55f6-4232-91da-90a17e323163	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	7312b174-b3a8-4c2f-8f26-4f5158eb021a	a2c8500c-4372-4e66-a4e2-76925b311dd4	p_a2c8500c-4372-4e66-a4e2-76925b311dd4	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
133f5a7d-bb05-498b-8ea7-a6800f780720	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	9c8ba64e-052f-44ca-981d-ec6b8d07d544	a2c8500c-4372-4e66-a4e2-76925b311dd4	p_a2c8500c-4372-4e66-a4e2-76925b311dd4	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
132c878f-e97a-4a72-a146-ccad660e4bfc	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	6969a1b3-6192-4b71-bb29-4bb13279b9a1	a2c8500c-4372-4e66-a4e2-76925b311dd4	p_a2c8500c-4372-4e66-a4e2-76925b311dd4	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
49f12867-68ea-4c9c-a2bb-460b64dcb26f	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	7312b174-b3a8-4c2f-8f26-4f5158eb021a	c230a7e6-0ea6-4f57-a4f2-6538986ba44a	p_c230a7e6-0ea6-4f57-a4f2-6538986ba44a	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
c22d40eb-4cfd-47ef-9e81-76ddebd41e44	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	9c8ba64e-052f-44ca-981d-ec6b8d07d544	c230a7e6-0ea6-4f57-a4f2-6538986ba44a	p_c230a7e6-0ea6-4f57-a4f2-6538986ba44a	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
ccec5c77-4f34-409e-a602-1414bc7a5fe3	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	6969a1b3-6192-4b71-bb29-4bb13279b9a1	c230a7e6-0ea6-4f57-a4f2-6538986ba44a	p_c230a7e6-0ea6-4f57-a4f2-6538986ba44a	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
2fdd33a2-2b1e-4e8b-a6a8-f18f9a103742	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	12e380f5-dbdd-469e-a942-355bf93d5b60	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
7ae91a94-718b-465b-b146-f5c3c6602975	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	373cd255-952a-428e-b57d-293081b1f8b9	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
68bdaf2e-3fdb-4579-9c7f-002cda5f620a	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	842b82ad-09ce-4179-b90d-eb8e60a2de45	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
44b72803-347a-4630-bf79-0bacc06a25f8	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	7f7c2b7d-f134-4274-b2c5-3b11928777c3	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
311935ad-0da0-41ee-b929-59c6cbeae45e	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	8a104484-bf63-4649-91b4-4638b9be5c13	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
555d603a-c47a-494c-bd01-5583beb2e71a	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	08b155cd-fd86-4165-9e15-deb50c36bcd2	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
22fbb33a-73af-4598-8f8a-c57b031ec754	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:22:07.025	2026-11-30 08:22:07.025
c0d6e2f9-fa77-4c4d-a284-c1fcded557a2	06c393d9-c423-445b-ab9e-06e35dd347fc	7312b174-b3a8-4c2f-8f26-4f5158eb021a	ca9ce286-6855-4002-9af3-b014d9bff07f	p_ca9ce286-6855-4002-9af3-b014d9bff07f	B	\N	\N	\N	f	40	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
5baef72f-ef14-408d-9b44-a6af476d72ed	06c393d9-c423-445b-ab9e-06e35dd347fc	9c8ba64e-052f-44ca-981d-ec6b8d07d544	ca9ce286-6855-4002-9af3-b014d9bff07f	p_ca9ce286-6855-4002-9af3-b014d9bff07f	C	\N	\N	\N	f	30	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
3cc6459e-bfcc-4e76-8b1c-b861bc8bc63e	06c393d9-c423-445b-ab9e-06e35dd347fc	6969a1b3-6192-4b71-bb29-4bb13279b9a1	ca9ce286-6855-4002-9af3-b014d9bff07f	p_ca9ce286-6855-4002-9af3-b014d9bff07f	B	\N	\N	\N	f	40	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
bec473a0-56df-4e44-90b3-e185e8ca31e8	06c393d9-c423-445b-ab9e-06e35dd347fc	12e380f5-dbdd-469e-a942-355bf93d5b60	\N	shared	B	\N	\N	\N	f	40	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
cd307680-3916-4795-9e85-c4b1c36b5b8f	06c393d9-c423-445b-ab9e-06e35dd347fc	373cd255-952a-428e-b57d-293081b1f8b9	\N	shared	B	\N	\N	\N	f	40	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
115962e9-6210-46d7-92eb-199593c39b38	06c393d9-c423-445b-ab9e-06e35dd347fc	842b82ad-09ce-4179-b90d-eb8e60a2de45	\N	shared	C	\N	\N	\N	f	30	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
5417ee49-9c35-4967-a466-18004dfaa865	06c393d9-c423-445b-ab9e-06e35dd347fc	7f7c2b7d-f134-4274-b2c5-3b11928777c3	\N	shared	B	\N	\N	\N	f	40	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
08da9ba2-40af-47de-8782-2586e2209632	06c393d9-c423-445b-ab9e-06e35dd347fc	8a104484-bf63-4649-91b4-4638b9be5c13	\N	shared	B	\N	\N	\N	f	40	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
3192c674-e36e-462b-91c6-7c7a56dcf800	06c393d9-c423-445b-ab9e-06e35dd347fc	08b155cd-fd86-4165-9e15-deb50c36bcd2	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
e94f724a-d812-4e40-becd-3eb3b529facd	06c393d9-c423-445b-ab9e-06e35dd347fc	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	\N	shared	B	\N	\N	\N	f	40	2026-11-30 08:22:07.091	2026-11-30 08:22:07.091
11672620-f4c4-4505-804f-20baf0182eda	15a43c72-2428-44a0-af84-11103394bfa9	7312b174-b3a8-4c2f-8f26-4f5158eb021a	975970a0-d3ac-4e0f-a38a-fcb0aea56766	p_975970a0-d3ac-4e0f-a38a-fcb0aea56766	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
3517ba56-4827-46b9-acbf-f15a620cda86	15a43c72-2428-44a0-af84-11103394bfa9	9c8ba64e-052f-44ca-981d-ec6b8d07d544	975970a0-d3ac-4e0f-a38a-fcb0aea56766	p_975970a0-d3ac-4e0f-a38a-fcb0aea56766	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
8cc9e819-98d7-4ef8-8734-2fa1106c0095	15a43c72-2428-44a0-af84-11103394bfa9	6969a1b3-6192-4b71-bb29-4bb13279b9a1	975970a0-d3ac-4e0f-a38a-fcb0aea56766	p_975970a0-d3ac-4e0f-a38a-fcb0aea56766	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
6b544aea-5bbe-42d4-9996-a3dcbae4d81c	15a43c72-2428-44a0-af84-11103394bfa9	12e380f5-dbdd-469e-a942-355bf93d5b60	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
fbd21f58-d9eb-4ec1-84e8-09dd1f1b1ecc	15a43c72-2428-44a0-af84-11103394bfa9	373cd255-952a-428e-b57d-293081b1f8b9	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
cf796b8f-06da-4abe-a623-ed42488e9a8d	15a43c72-2428-44a0-af84-11103394bfa9	842b82ad-09ce-4179-b90d-eb8e60a2de45	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
c1d80133-b78f-4467-adc9-9f66bdc9154f	15a43c72-2428-44a0-af84-11103394bfa9	7f7c2b7d-f134-4274-b2c5-3b11928777c3	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
80e31979-7371-4bbd-9d8a-73ee8063702b	15a43c72-2428-44a0-af84-11103394bfa9	8a104484-bf63-4649-91b4-4638b9be5c13	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
a785ada4-15e7-4233-80b6-df3e99f0dc1c	15a43c72-2428-44a0-af84-11103394bfa9	08b155cd-fd86-4165-9e15-deb50c36bcd2	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
873f52e1-dc64-4f4a-92aa-48c8388c7a3d	15a43c72-2428-44a0-af84-11103394bfa9	ffa4e970-7412-4b6e-8aa4-caf2fa29aa57	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
e8376f4f-ca91-48eb-8582-df66c4ff61dd	15a43c72-2428-44a0-af84-11103394bfa9	75dcf336-4a6d-403f-9191-8191ff14c4a9	\N	shared	A	\N	\N	\N	f	50	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
\.


--
-- Data for Name: submission_product_skips; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.submission_product_skips (id, submission_id, product_id) FROM stdin;
5bb5d578-5667-4bb4-9c18-a2184af6da82	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	098e66f0-98ae-41f9-b0ba-d293e860436d
8b5e25bd-6984-4db6-9938-872892da4357	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	ca9ce286-6855-4002-9af3-b014d9bff07f
9493f2eb-90f8-4a54-a5b7-9f7dcee88213	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	6810991d-a14c-4563-9fe3-afabf068dd5f
090e45c6-1182-44ae-9ffb-df676464aa42	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	de3af2c6-d980-47d4-9716-52232c1847d0
60fad521-e1af-4da3-a9de-fa68bdf400ba	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	1020200d-06d5-4925-98f6-fa4a61d6aeab
6e59a39e-9dd5-4814-966c-39ee1471e19a	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	6dc057ee-468f-4bb3-b138-8e33b6a84570
0ed8296e-cc42-44d0-9099-c3b13897cd67	90ec9cbe-cb0a-4775-b587-e7ea78d01dff	d1df5db5-8cd7-480c-804d-ccc6ac9590bc
f749a703-61e9-4a68-863a-afdbfd28defc	06c393d9-c423-445b-ab9e-06e35dd347fc	a2c8500c-4372-4e66-a4e2-76925b311dd4
52d0db74-b333-4385-9903-9480b082fc25	06c393d9-c423-445b-ab9e-06e35dd347fc	c230a7e6-0ea6-4f57-a4f2-6538986ba44a
705bfbbf-e00d-4ab6-8ce8-f0af01658191	06c393d9-c423-445b-ab9e-06e35dd347fc	098e66f0-98ae-41f9-b0ba-d293e860436d
ea1acc7c-8607-4501-b803-ada6f73fa017	06c393d9-c423-445b-ab9e-06e35dd347fc	6810991d-a14c-4563-9fe3-afabf068dd5f
19e59016-7c6b-4cc8-9039-70fc5a90f830	06c393d9-c423-445b-ab9e-06e35dd347fc	de3af2c6-d980-47d4-9716-52232c1847d0
eec33af6-464e-4203-b827-5130b159a270	06c393d9-c423-445b-ab9e-06e35dd347fc	1020200d-06d5-4925-98f6-fa4a61d6aeab
c55b4b92-fab6-418f-a078-cae9b8c053a2	06c393d9-c423-445b-ab9e-06e35dd347fc	6dc057ee-468f-4bb3-b138-8e33b6a84570
0d27bcaa-ca09-4071-8b57-6835fa106cf5	06c393d9-c423-445b-ab9e-06e35dd347fc	d1df5db5-8cd7-480c-804d-ccc6ac9590bc
7ea0094d-9b33-4b4e-8d0f-649ba7f5708c	15a43c72-2428-44a0-af84-11103394bfa9	43dc075a-d0dc-43f7-a085-23fe123098c2
6e521a9d-5cbe-4a60-8d1e-8db4801ddaaa	15a43c72-2428-44a0-af84-11103394bfa9	d78a0279-6cf8-47e2-873f-2925addef8bb
23a0f600-1a21-4386-8940-5a7f4ec9090d	15a43c72-2428-44a0-af84-11103394bfa9	770cc4e0-392d-4eab-9a0d-f85ce3be6b6f
\.


--
-- Data for Name: submissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.submissions (id, questionnaire_id, submission_code, customer_name, country, contact_name, contact_email, period_year, customer_note, internal_note, status, submitted_by, submitted_at, created_at, updated_at) FROM stdin;
90ec9cbe-cb0a-4775-b587-e7ea78d01dff	9615ed49-73ca-41b9-8646-5ea6c961f01d	CSQ-2025-000001	CHINKOU MEDICAL	TAIWAN			2025	\N	\N	reviewed	\N	2026-11-30 08:22:06.993	2026-11-30 08:22:06.993	2026-11-30 08:22:07.004
06c393d9-c423-445b-ab9e-06e35dd347fc	9615ed49-73ca-41b9-8646-5ea6c961f01d	CSQ-2025-000002	A&R TEXTIL	GERMANY			2025	\N	\N	reviewed	\N	2026-11-30 08:22:07.068	2026-11-30 08:22:07.068	2026-11-30 08:22:07.076
15a43c72-2428-44a0-af84-11103394bfa9	4cfeea77-ba22-40d0-8705-821036196c27	CSQ-2026-000001	Klinik Sehat	INDONESIA	Sari		2026	\N	\N	submitted	\N	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45	2026-11-30 08:24:54.45
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, password_hash, role, is_active, created_at, updated_at, deleted_at) FROM stdin;
6a81d39f-79f9-4db3-8cea-4c16e72126eb	Audit Check	archived.6a81d39f-79f9-4db3-8cea-4c16e72126eb@removed.local	$2b$10$Htc1ZTSOBICs3iBVABA1EOQwv.oMFBKVaD7VrnjZE8dfBZ1yygfxq	viewer	f	2026-12-02 02:58:30.042	2026-12-02 02:59:54.432	2026-12-02 02:59:54.419
b977a2fd-58cc-4609-a06a-5a6903cc2d12	Sandra	sandra@abnmedical.com	$2b$10$oQQ9.387DcJAfsIf6.fhSOumIa7Yl09D/JTh7ljDNs9Nfl0GoOlMK	admin	t	2026-12-02 03:17:26.585	2026-12-02 03:17:26.585	\N
e26f7503-66f5-4e7c-8271-b4ceeb1ee3a3	Henri	henri@abnmedical.com	$2b$10$vXOT7xGngwLY0DDcCIRbnuK4Hoz0T8qWsnxUpqY1syi9kmhDQDIoq	viewer	t	2026-11-30 08:22:06.263	2026-12-02 03:20:27.673	\N
5119b8a2-e6ed-4197-9303-5887f7c3eac5	Hendra	hendra@abnmedical.com	$2b$10$u59qo5xQ9W/tq1F7qVkwFu9tzFWKqjZzgRK2R44QrLEexUp2tczD6	admin	t	2026-11-30 08:22:06.271	2026-12-02 03:20:33.205	\N
38b3aa04-9a42-43b4-8497-27c759147de4	Super Admin	bubun@abnmedical.com	$2b$10$b.wrt1VNZ3YTD0cn9hYFE.wguewlh0PAgpx6mzzVdDsh/4E5aiN.u	super_admin	t	2026-11-30 08:22:06.242	2026-12-02 09:28:57.831	\N
\.


--
-- Name: access_roles access_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.access_roles
    ADD CONSTRAINT access_roles_pkey PRIMARY KEY (code);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: product_questions product_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_questions
    ADD CONSTRAINT product_questions_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: question_bank question_bank_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_bank
    ADD CONSTRAINT question_bank_pkey PRIMARY KEY (id);


--
-- Name: question_options question_options_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_options
    ADD CONSTRAINT question_options_pkey PRIMARY KEY (id);


--
-- Name: questionnaire_products questionnaire_products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questionnaire_products
    ADD CONSTRAINT questionnaire_products_pkey PRIMARY KEY (id);


--
-- Name: questionnaire_questions questionnaire_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questionnaire_questions
    ADD CONSTRAINT questionnaire_questions_pkey PRIMARY KEY (id);


--
-- Name: questionnaires questionnaires_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questionnaires
    ADD CONSTRAINT questionnaires_pkey PRIMARY KEY (id);


--
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (role, permission);


--
-- Name: submission_answers submission_answers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submission_answers
    ADD CONSTRAINT submission_answers_pkey PRIMARY KEY (id);


--
-- Name: submission_product_skips submission_product_skips_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submission_product_skips
    ADD CONSTRAINT submission_product_skips_pkey PRIMARY KEY (id);


--
-- Name: submissions submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submissions
    ADD CONSTRAINT submissions_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: audit_logs_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_created_at_idx ON public.audit_logs USING btree (created_at);


--
-- Name: audit_logs_entity_type_entity_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_entity_type_entity_id_idx ON public.audit_logs USING btree (entity_type, entity_id);


--
-- Name: audit_logs_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_user_id_idx ON public.audit_logs USING btree (user_id);


--
-- Name: product_questions_product_id_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX product_questions_product_id_order_idx ON public.product_questions USING btree (product_id, "order");


--
-- Name: product_questions_product_id_question_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX product_questions_product_id_question_id_key ON public.product_questions USING btree (product_id, question_id);


--
-- Name: products_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX products_code_key ON public.products USING btree (code);


--
-- Name: products_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX products_is_active_idx ON public.products USING btree (is_active);


--
-- Name: products_market_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX products_market_idx ON public.products USING btree (market);


--
-- Name: question_bank_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX question_bank_code_key ON public.question_bank USING btree (code);


--
-- Name: question_bank_criteria_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX question_bank_criteria_idx ON public.question_bank USING btree (criteria);


--
-- Name: question_bank_type_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX question_bank_type_idx ON public.question_bank USING btree (type);


--
-- Name: question_options_question_id_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX question_options_question_id_order_idx ON public.question_options USING btree (question_id, "order");


--
-- Name: questionnaire_products_questionnaire_id_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX questionnaire_products_questionnaire_id_order_idx ON public.questionnaire_products USING btree (questionnaire_id, "order");


--
-- Name: questionnaire_products_questionnaire_id_product_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX questionnaire_products_questionnaire_id_product_id_key ON public.questionnaire_products USING btree (questionnaire_id, product_id);


--
-- Name: questionnaire_questions_questionnaire_id_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX questionnaire_questions_questionnaire_id_order_idx ON public.questionnaire_questions USING btree (questionnaire_id, "order");


--
-- Name: questionnaire_questions_questionnaire_id_question_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX questionnaire_questions_questionnaire_id_question_id_key ON public.questionnaire_questions USING btree (questionnaire_id, question_id);


--
-- Name: questionnaires_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX questionnaires_code_key ON public.questionnaires USING btree (code);


--
-- Name: questionnaires_format_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX questionnaires_format_idx ON public.questionnaires USING btree (format);


--
-- Name: questionnaires_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX questionnaires_is_active_idx ON public.questionnaires USING btree (is_active);


--
-- Name: role_permissions_role_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX role_permissions_role_idx ON public.role_permissions USING btree (role);


--
-- Name: submission_answers_question_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submission_answers_question_id_idx ON public.submission_answers USING btree (question_id);


--
-- Name: submission_answers_submission_id_scope_key_question_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX submission_answers_submission_id_scope_key_question_id_key ON public.submission_answers USING btree (submission_id, scope_key, question_id);


--
-- Name: submission_product_skips_submission_id_product_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX submission_product_skips_submission_id_product_id_key ON public.submission_product_skips USING btree (submission_id, product_id);


--
-- Name: submissions_questionnaire_id_period_year_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submissions_questionnaire_id_period_year_idx ON public.submissions USING btree (questionnaire_id, period_year);


--
-- Name: submissions_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submissions_status_idx ON public.submissions USING btree (status);


--
-- Name: submissions_submission_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX submissions_submission_code_key ON public.submissions USING btree (submission_code);


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: users_role_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_role_idx ON public.users USING btree (role);


--
-- Name: audit_logs audit_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: product_questions product_questions_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_questions
    ADD CONSTRAINT product_questions_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: product_questions product_questions_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_questions
    ADD CONSTRAINT product_questions_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.question_bank(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: products products_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: question_bank question_bank_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_bank
    ADD CONSTRAINT question_bank_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: question_options question_options_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_options
    ADD CONSTRAINT question_options_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.question_bank(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: questionnaire_products questionnaire_products_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questionnaire_products
    ADD CONSTRAINT questionnaire_products_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: questionnaire_products questionnaire_products_questionnaire_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questionnaire_products
    ADD CONSTRAINT questionnaire_products_questionnaire_id_fkey FOREIGN KEY (questionnaire_id) REFERENCES public.questionnaires(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: questionnaire_questions questionnaire_questions_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questionnaire_questions
    ADD CONSTRAINT questionnaire_questions_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.question_bank(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: questionnaire_questions questionnaire_questions_questionnaire_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questionnaire_questions
    ADD CONSTRAINT questionnaire_questions_questionnaire_id_fkey FOREIGN KEY (questionnaire_id) REFERENCES public.questionnaires(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: questionnaires questionnaires_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questionnaires
    ADD CONSTRAINT questionnaires_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: submission_answers submission_answers_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submission_answers
    ADD CONSTRAINT submission_answers_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: submission_answers submission_answers_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submission_answers
    ADD CONSTRAINT submission_answers_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.question_bank(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: submission_answers submission_answers_submission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submission_answers
    ADD CONSTRAINT submission_answers_submission_id_fkey FOREIGN KEY (submission_id) REFERENCES public.submissions(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: submission_product_skips submission_product_skips_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submission_product_skips
    ADD CONSTRAINT submission_product_skips_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: submission_product_skips submission_product_skips_submission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submission_product_skips
    ADD CONSTRAINT submission_product_skips_submission_id_fkey FOREIGN KEY (submission_id) REFERENCES public.submissions(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: submissions submissions_questionnaire_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submissions
    ADD CONSTRAINT submissions_questionnaire_id_fkey FOREIGN KEY (questionnaire_id) REFERENCES public.questionnaires(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: submissions submissions_submitted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submissions
    ADD CONSTRAINT submissions_submitted_by_fkey FOREIGN KEY (submitted_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict JD5SjBkapdy8PGIPdk0tJJu8k0mCMST7MxbclQ9CaWGNhb78DDJUzJeOSwL6CX2

