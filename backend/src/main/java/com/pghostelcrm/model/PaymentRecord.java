package com.pghostelcrm.model;
import jakarta.persistence.*;
@Entity @Table(name="payment_records")
public class PaymentRecord {
    @Id private Long id;
    private Long tenantId; private String name; private String room;
    private int amount; private String month; private String date; private String mode;
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public Long getTenantId(){return tenantId;} public void setTenantId(Long v){tenantId=v;}
    public String getName(){return name;} public void setName(String v){name=v;}
    public String getRoom(){return room;} public void setRoom(String v){room=v;}
    public int getAmount(){return amount;} public void setAmount(int v){amount=v;}
    public String getMonth(){return month;} public void setMonth(String v){month=v;}
    public String getDate(){return date;} public void setDate(String v){date=v;}
    public String getMode(){return mode;} public void setMode(String v){mode=v;}
}
