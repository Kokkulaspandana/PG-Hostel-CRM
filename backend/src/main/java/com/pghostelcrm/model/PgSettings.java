package com.pghostelcrm.model;
import jakarta.persistence.*;
@Entity @Table(name="pg_settings")
public class PgSettings {
    @Id private Long id = 1L;
    private String pgName; private String area; private String qrName;
    @Lob @Column(columnDefinition="TEXT") private String qrData;
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getPgName(){return pgName;} public void setPgName(String v){pgName=v;}
    public String getArea(){return area;} public void setArea(String v){area=v;}
    public String getQrName(){return qrName;} public void setQrName(String v){qrName=v;}
    public String getQrData(){return qrData;} public void setQrData(String v){qrData=v;}
}
