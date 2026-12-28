package com.pghostelcrm.model;
import jakarta.persistence.*;
@Entity @Table(name="tenants")
public class Tenant {
    @Id private Long id;
    private String name; private String room; private String bed;
    private String phone; private String phoneRaw; private String emergency;
    private String aadhar; private int rent; private int deposit;
    private boolean paid; private String joined; private String sharing;
    private String food; private String vacateDate;
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public String getName(){return name;} public void setName(String v){name=v;}
    public String getRoom(){return room;} public void setRoom(String v){room=v;}
    public String getBed(){return bed;} public void setBed(String v){bed=v;}
    public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
    public String getPhoneRaw(){return phoneRaw;} public void setPhoneRaw(String v){phoneRaw=v;}
    public String getEmergency(){return emergency;} public void setEmergency(String v){emergency=v;}
    public String getAadhar(){return aadhar;} public void setAadhar(String v){aadhar=v;}
    public int getRent(){return rent;} public void setRent(int v){rent=v;}
    public int getDeposit(){return deposit;} public void setDeposit(int v){deposit=v;}
    public boolean isPaid(){return paid;} public void setPaid(boolean v){paid=v;}
    public String getJoined(){return joined;} public void setJoined(String v){joined=v;}
    public String getSharing(){return sharing;} public void setSharing(String v){sharing=v;}
    public String getFood(){return food;} public void setFood(String v){food=v;}
    public String getVacateDate(){return vacateDate;} public void setVacateDate(String v){vacateDate=v;}
}
