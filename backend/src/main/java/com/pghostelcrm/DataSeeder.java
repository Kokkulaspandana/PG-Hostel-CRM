package com.pghostelcrm;
import com.pghostelcrm.model.*;
import com.pghostelcrm.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;
@Component
public class DataSeeder implements CommandLineRunner {
    private final TenantRepository tenants; private final RoomRepository rooms;
    private final ExpenseRepository expenses; private final PaymentRecordRepository payments;
    private final PgSettingsRepository settings;
    public DataSeeder(TenantRepository t,RoomRepository r,ExpenseRepository e,PaymentRecordRepository p,PgSettingsRepository s){
        tenants=t;rooms=r;expenses=e;payments=p;settings=s;}
    public void run(String... args){
        if(rooms.count()==0){
            rooms.saveAll(List.of(
                room("101",1,"3 Sharing",3,6500),room("102",1,"2 Sharing",2,8000),
                room("103",1,"3 Sharing",3,6500),room("201",2,"4 Sharing",4,5500),
                room("202",2,"Single",1,11000),room("203",2,"2 Sharing",2,8000),
                room("204",2,"3 Sharing",3,6500),room("301",3,"2 Sharing",2,8500)));
        }
        if(tenants.count()==0){
            tenants.saveAll(List.of(
                tenant(1,"Ananya Reddy","101","A","98XXXXXX21","97XXXXXX11","aadhar-ananya.pdf",6500,true,"2026-08-03","3 Sharing","Veg",""),
                tenant(2,"Priya Sharma","101","B","97XXXXXX34","96XXXXXX22","aadhar-priya.jpg",6500,true,"2026-09-01","3 Sharing","Veg",""),
                tenant(3,"Kavya Nair","101","C","96XXXXXX45","95XXXXXX33","",6500,false,"2026-10-12","3 Sharing","Non-Veg",""),
                tenant(4,"Sneha Patil","102","A","95XXXXXX56","94XXXXXX44","aadhar-sneha.pdf",8000,true,"2026-07-15","2 Sharing","Veg","2027-01-15"),
                tenant(5,"Divya Menon","102","B","94XXXXXX67","93XXXXXX55","aadhar-divya.pdf",8000,false,"2026-11-02","2 Sharing","Veg",""),
                tenant(6,"Harika Rao","201","A","93XXXXXX78","92XXXXXX66","",5500,true,"2026-06-20","4 Sharing","Non-Veg",""),
                tenant(7,"Meera Joshi","201","B","92XXXXXX89","91XXXXXX77","aadhar-meera.jpg",5500,true,"2026-09-18","4 Sharing","Veg",""),
                tenant(8,"Lakshmi Devi","201","C","91XXXXXX90","90XXXXXX88","aadhar-lakshmi.pdf",5500,false,"2026-12-01","4 Sharing","Veg",""),
                tenant(9,"Ritu Verma","202","A","90XXXXXX12","89XXXXXX99","aadhar-ritu.pdf",11000,true,"2026-05-10","Single","Veg",""),
                tenant(10,"Nisha Gupta","203","A","89XXXXXX23","88XXXXXX10","",8000,true,"2026-10-25","2 Sharing","Non-Veg","")));
        }
        if(settings.count()==0){
            PgSettings s=new PgSettings();s.setPgName("Sunrise Women PG");s.setArea("Uppal, Hyderabad");
            s.setQrName("");s.setQrData("");settings.save(s);
        }
    }
    private Room room(String n,int f,String sh,int b,int r){Room x=new Room();x.setRoom(n);x.setFloor(f);x.setSharing(sh);x.setBeds(b);x.setRent(r);return x;}
    private Tenant tenant(long id,String name,String room,String bed,String phone,String em,String aadhar,int rent,boolean paid,String joined,String sharing,String food,String vacate){
        Tenant t=new Tenant();t.setId(id);t.setName(name);t.setRoom(room);t.setBed(bed);t.setPhone(phone);
        t.setEmergency(em);t.setAadhar(aadhar);t.setRent(rent);t.setDeposit(rent);t.setPaid(paid);
        t.setJoined(joined);t.setSharing(sharing);t.setFood(food);t.setVacateDate(vacate);return t;}
}
