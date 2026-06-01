--
-- PostgreSQL database dump
--

\restrict RCaFuenu7So566bTZV4B3PBbdwtekiwOSt93OIVMWH9aINlaQqGoqhUILhzK3O3

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.role AS ENUM (
    'ADMIN',
    'USER'
);


ALTER TYPE public.role OWNER TO postgres;

--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.set_updated_at() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: car_images; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.car_images (
    id integer NOT NULL,
    url text NOT NULL,
    car_id integer NOT NULL
);


ALTER TABLE public.car_images OWNER TO postgres;

--
-- Name: car_images_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.car_images_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.car_images_id_seq OWNER TO postgres;

--
-- Name: car_images_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.car_images_id_seq OWNED BY public.car_images.id;


--
-- Name: cars; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cars (
    id integer NOT NULL,
    name text NOT NULL,
    brand text NOT NULL,
    model text NOT NULL,
    year integer NOT NULL,
    price integer NOT NULL,
    description text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    image_url text,
    type text
);


ALTER TABLE public.cars OWNER TO postgres;

--
-- Name: cars_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cars_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cars_id_seq OWNER TO postgres;

--
-- Name: cars_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cars_id_seq OWNED BY public.cars.id;


--
-- Name: favorites; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.favorites (
    id integer NOT NULL,
    user_id integer,
    car_id integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.favorites OWNER TO postgres;

--
-- Name: favorites_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.favorites_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.favorites_id_seq OWNER TO postgres;

--
-- Name: favorites_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.favorites_id_seq OWNED BY public.favorites.id;


--
-- Name: inquiries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inquiries (
    id integer NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    message text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    car_id integer NOT NULL,
    handled boolean DEFAULT false NOT NULL
);


ALTER TABLE public.inquiries OWNER TO postgres;

--
-- Name: inquiries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.inquiries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inquiries_id_seq OWNER TO postgres;

--
-- Name: inquiries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.inquiries_id_seq OWNED BY public.inquiries.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash text NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: car_images id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.car_images ALTER COLUMN id SET DEFAULT nextval('public.car_images_id_seq'::regclass);


--
-- Name: cars id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cars ALTER COLUMN id SET DEFAULT nextval('public.cars_id_seq'::regclass);


--
-- Name: favorites id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorites ALTER COLUMN id SET DEFAULT nextval('public.favorites_id_seq'::regclass);


--
-- Name: inquiries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inquiries ALTER COLUMN id SET DEFAULT nextval('public.inquiries_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: car_images; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.car_images (id, url, car_id) FROM stdin;
\.


--
-- Data for Name: cars; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cars (id, name, brand, model, year, price, description, created_at, updated_at, image_url, type) FROM stdin;
20	Hilux Double Cab	Toyota	Hilux	2019	2300000	Reliable pickup for off-road and load.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/hilux.jpg	Pickup
21	S6 EV	BYD	S6	2021	1800000	Electric SUV with smooth drive.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/byd_s6.jpg	SUV
22	Dzire GL	Suzuki	Dzire	2020	1000000	Compact sedan, ideal for city driving.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/dzire.jpg	Sedan
23	Santa Fe	Hyundai	Santa Fe	2022	2800000	Spacious and comfortable family SUV.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/santafe.jpg	SUV
24	Elantra	Hyundai	Elantra	2021	1950000	Stylish sedan with great fuel economy.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/elantra.jpg	Sedan
25	Isuzu NKR	Isuzu	NKR	2018	4500000	Light-duty commercial truck.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/nkr.jpg	Truck
26	Civic	Honda	Civic	2019	1700000	Popular sedan with sporty performance.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/civic.jpg	Sedan
27	Land Cruiser Prado	Toyota	Prado	2021	5600000	Luxury off-road SUV.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/prado.jpg	SUV
28	Rav4	Toyota	Rav4	2020	3100000	Reliable mid-size SUV.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/rav4.jpg	SUV
29	Axio	Toyota	Axio	2015	1200000	Economic and widely available.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/axio.jpg	Sedan
30	Passo	Toyota	Passo	2012	700000	Small city hatchback.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/passo.jpg	Hatchback
31	Swift	Suzuki	Swift	2016	850000	Agile and light for city use.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/swift.jpg	Hatchback
32	Fortuner	Toyota	Fortuner	2022	5200000	High-ground SUV for rough roads.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/fortuner.jpg	SUV
33	Yaris Sedan	Toyota	Yaris	2020	1800000	Modern and compact sedan.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/yaris.jpg	Sedan
34	Model 3	Tesla	Model 3	2021	6000000	Electric sedan with smart tech.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/model3.jpg	EV
35	CR-V	Honda	CR-V	2020	3200000	Comfortable crossover SUV.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/crv.jpg	SUV
36	H1 Bus	Hyundai	H1	2017	2800000	Passenger van for business or family.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/h1.jpg	Van
37	Ciaz	Suzuki	Ciaz	2018	1400000	Mid-size sedan with luxury feel.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/ciaz.jpg	Sedan
38	BYD Dolphin	BYD	Dolphin	2023	2500000	Compact electric hatchback.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/dolphin.jpg	EV Hatchback
39	Wingle 5	Great Wall	Wingle 5	2020	2100000	Affordable Chinese-built pickup.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/wingle5.jpg	Pickup
40	Mazda Demio	Mazda	Demio	2014	900000	Economical small car.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/demio.jpg	Hatchback
41	Hardbody	Nissan	NP300	2019	2400000	Tough utility truck.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/np300.jpg	Pickup
42	ISUZU FSR	Isuzu	FSR	2017	6700000	Heavy-duty cargo truck.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	/uploads/truck4.jpg	Truck
43	Prius	Toyota	Prius	2016	1600000	Hybrid for urban economy.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/prius.jpg	Hybrid
44	Avanza	Toyota	Avanza	2018	1650000	7-seater small MPV.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/avanza.jpg	MPV
46	JAC J5	JAC	J5	2015	1100000	Chinese budget sedan.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/jacj5.jpg	Sedan
47	i10	Hyundai	i10	2015	800000	Entry-level city car.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/i10.jpg	Hatchback
48	Picanto	Kia	Picanto	2016	850000	Compact and practical.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/picanto.jpg	Hatchback
49	Terios	Daihatsu	Terios	2013	1300000	Small 4x4 good for rough terrain.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/terios.jpg	SUV
50	Corolla Altis	Toyota	Corolla	2017	1900000	Durable and highly available.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/altis.jpg	Sedan
51	BYD Song Plus	BYD	Song Plus	2022	3800000	New-gen EV SUV.	2025-08-27 14:39:15.270978+03	2025-08-27 14:39:15.270978+03	https://example.com/images/songplus.jpg	EV SUV
53	Ferrari f40	Ferrari	sedan	2022	125000000	Super car And Very Fast	2025-08-27 20:05:58.746385+03	2025-08-27 20:05:58.746385+03	/uploads/1756314358692-695097607.jpg	\N
54	Nissan Patrol 2022	Nissan	lxs	2022	20000000	Vip car 	2025-08-27 20:20:04.802461+03	2025-08-27 20:20:04.802461+03	/uploads/1756315204637-790736974.jpeg	\N
55	Porshe 911	Porshe	911 GTR	2010	20000000	Iconic and Super fast with manual transmition	2025-09-01 10:41:20.539655+03	2025-09-01 10:41:20.539655+03	/uploads/1756712480380-3969621.jpg	sedan
56	Range rover 2023	Range Rover	RR	2023	60000000	VVIP	2025-09-01 10:44:00.961941+03	2025-09-01 10:44:00.961941+03	/uploads/1756712640681-702955248.jpg	SUV
57	Ferrari f40	00	f40	2020	22	ffd	2025-09-01 19:23:56.148535+03	2025-09-01 19:23:56.148535+03	/uploads/1756743836043-606637490.jpg	sedan
19	Vitz RS	Toyota	Vitz	2013	650000	Compact hatchback, fuel efficient.	2025-08-27 14:39:15.270978+03	2025-09-02 17:41:25.786131+03	/uploads/compact.jpg	Hatchback
58	Toyota Vitz 2006	Toyota	vitz 	2006	1200000	Reliable and clean with manual transmition	2025-09-03 02:26:30.734598+03	2025-09-03 02:26:30.734598+03	/uploads/1756855590652-689833195.jpg	compact
45	D-Max	Isuzu	D-Max	2020	2500000	Reliable double-cab pickup.	2025-08-27 14:39:15.270978+03	2025-09-03 02:31:44.641325+03	/uploads/pickup2.jpg	Pickup
52	Actros	Mercedes-Benz	Actros	2018	15000000	Heavy-duty German truck.	2025-08-27 14:39:15.270978+03	2025-09-03 02:33:00.03484+03	/uploads/truck2.jpg	Truck
\.


--
-- Data for Name: favorites; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.favorites (id, user_id, car_id, created_at) FROM stdin;
\.


--
-- Data for Name: inquiries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inquiries (id, name, email, phone, message, created_at, car_id, handled) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, email, password_hash, created_at) FROM stdin;
\.


--
-- Name: car_images_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.car_images_id_seq', 1, false);


--
-- Name: cars_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cars_id_seq', 58, true);


--
-- Name: favorites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.favorites_id_seq', 1, false);


--
-- Name: inquiries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.inquiries_id_seq', 1, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 1, false);


--
-- Name: car_images car_images_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.car_images
    ADD CONSTRAINT car_images_pkey PRIMARY KEY (id);


--
-- Name: cars cars_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cars
    ADD CONSTRAINT cars_pkey PRIMARY KEY (id);


--
-- Name: favorites favorites_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_pkey PRIMARY KEY (id);


--
-- Name: favorites favorites_user_id_car_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_user_id_car_id_key UNIQUE (user_id, car_id);


--
-- Name: inquiries inquiries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inquiries
    ADD CONSTRAINT inquiries_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: cars trg_cars_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_cars_updated_at BEFORE UPDATE ON public.cars FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: car_images car_images_car_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.car_images
    ADD CONSTRAINT car_images_car_id_fkey FOREIGN KEY (car_id) REFERENCES public.cars(id) ON DELETE CASCADE;


--
-- Name: favorites favorites_car_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_car_id_fkey FOREIGN KEY (car_id) REFERENCES public.cars(id) ON DELETE CASCADE;


--
-- Name: favorites favorites_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: inquiries inquiries_car_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inquiries
    ADD CONSTRAINT inquiries_car_id_fkey FOREIGN KEY (car_id) REFERENCES public.cars(id) ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT USAGE ON SCHEMA public TO zemen_app;


--
-- Name: TABLE car_images; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.car_images TO zemen_app;


--
-- Name: SEQUENCE car_images_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.car_images_id_seq TO zemen_app;


--
-- Name: TABLE cars; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.cars TO zemen_app;


--
-- Name: SEQUENCE cars_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.cars_id_seq TO zemen_app;


--
-- Name: TABLE favorites; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.favorites TO zemen_app;


--
-- Name: SEQUENCE favorites_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.favorites_id_seq TO zemen_app;


--
-- Name: TABLE inquiries; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.inquiries TO zemen_app;


--
-- Name: SEQUENCE inquiries_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.inquiries_id_seq TO zemen_app;


--
-- Name: TABLE users; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.users TO zemen_app;


--
-- Name: SEQUENCE users_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.users_id_seq TO zemen_app;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO zemen_app;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT,INSERT,DELETE,UPDATE ON TABLES TO zemen_app;


--
-- PostgreSQL database dump complete
--

\unrestrict RCaFuenu7So566bTZV4B3PBbdwtekiwOSt93OIVMWH9aINlaQqGoqhUILhzK3O3

