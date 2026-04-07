create table khach_hang
(
    id         int identity
        primary key,
    dia_chi    nvarchar(255),
    deleted_at datetime2(6),
    ho_ten     nvarchar(255),
    is_deleted bit not null,
    sdt        varchar(255)
)
go

create table lo_hang
(
    id         int identity
        primary key,
    ten_lo     nvarchar(255),
    ngay_tao   datetime2(6),
    deleted_at datetime2(6),
    is_deleted bit not null,
    trang_thai nvarchar(255)
)
go

create table nha_cung_cap
(
    id         int identity
        primary key,
    dia_chi    nvarchar(255),
    deleted_at datetime2(6),
    ho_ten     nvarchar(255),
    is_deleted bit not null,
    sdt        varchar(255)
)
go

create table sysdiagrams
(
    name         sysname not null,
    principal_id int     not null,
    diagram_id   int identity
        primary key,
    version      int,
    definition   varbinary(max),
    constraint UK_principal_name
        unique (principal_id, name)
)
go

exec sp_addextendedproperty 'microsoft_database_tools_support', 1, 'SCHEMA', 'dbo', 'TABLE', 'sysdiagrams'
go

create table tinh_chat
(
    id            int identity
        primary key,
    deleted_at    datetime2(6),
    is_deleted    bit not null,
    ten_tinh_chat nvarchar(255)
)
go

create table tom
(
    id         int identity
        primary key,
    deleted_at datetime2(6),
    is_deleted bit not null,
    ten        nvarchar(255)
)
go

create table tinhchat_tom
(
    id           int identity
        primary key,
    ma_tinh_chat int
        constraint FK7t6h5twjbgvij17gd0ej8ikkr
            references tinh_chat,
    ma_tom       int
        constraint FK8pu5fg20jdyo7qye5fx74fu12
            references tom
)
go

create table users
(
    id            int identity
        primary key,
    created_at    datetime2(6),
    deleted_at    datetime2(6),
    email         varchar(255) not null
        constraint uk_users_email
            unique,
    is_deleted    bit          not null,
    password_hash varchar(255) not null,
    phone         varchar(20)  not null
        constraint uk_users_phone
            unique,
    role          varchar(50)  not null
        check ([role] = 'STAFF' OR [role] = 'ADMIN')
)
go

create table nhap_hang
(
    id                    int identity
        primary key,
    created_at            datetime2(6),
    deleted_at            datetime2(6),
    ngay_nhap_hang        datetime2(6),
    is_deleted            bit not null,
    ghi_chu               nvarchar(max),
    trang_thai_thanh_toan nvarchar(255),
    tong_tien_hang        float,
    created_by            int
        constraint FKr5xye4wq72b7pkpm5y4oprwst
            references users,
    nha_cung_cap          int
        constraint FKdg3fh3mfgpb1a02uqftt8b13n
            references nha_cung_cap
)
go

create table ctnhap_hang
(
    id               int identity
        primary key,
    deleted_at       datetime2(6),
    gia_nhap         float,
    is_deleted       bit not null,
    so_luong_nhap    float,
    ma_lo_hang       int
        constraint FK8rqprrrnapo7lwgj50k3bsc9p
            references lo_hang,
    ma_nhap_hang     int
        constraint FKas9b2o9ht1cpdm712o642vrap
            references nhap_hang,
    ma_tinh_chat_tom int
        constraint FKmk3u91m7od45ooepd3fu2lyh4
            references tinhchat_tom
)
go

create table refresh_tokens
(
    id            int identity
        primary key,
    hethan        datetimeoffset(6) not null,
    refresh_token varchar(255)      not null
        constraint UK1yihy5j142kjit22kgccjixro
            unique,
    dathuhoi      bit               not null,
    manguoidung   int               not null
        constraint FK1u5pc32c5ovv1m2qwjfoc5ra9
            references users
)
go

create table xuat_hang
(
    id                   int identity
        primary key,
    created_at           datetime2(6),
    deleted_at           datetime2(6),
    ngay_xuat            datetime2(6),
    is_deleted           bit not null,
    hinh_thuc_thanh_toan nvarchar(255),
    tong_thanh_toan      float,
    created_by           int
        constraint FK86xkshnmocpntoesg1ufxsbvh
            references users,
    khach_hang           int
        constraint FK312hi8vk0tb6kpad8b9d8oqoe
            references khach_hang
)
go

create table ctxuat_hang
(
    id                 int identity
        primary key,
    so_luong_thuc_giao float,
    muc_khau_tru       int,
    deleted_at         datetime2(6),
    is_deleted         bit not null,
    ly_do_tra_lai      nvarchar(max),
    so_luong_tra_lai   float,
    thanh_tien         float,
    don_gia            float,
    ma_xuat_hang       int
        constraint FKjhmwxw9cqe81kgrcel52t0pb7
            references xuat_hang,
    ma_ct_nhap_hang    int
        constraint FKtl49tlrd9dlso9wia2481a2i1
            references ctnhap_hang
)
go


